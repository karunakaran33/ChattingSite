import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import socket from "../services/socket";
import EmojiPicker from "emoji-picker-react";
import { useAuth } from "../context/AuthContext";

export default function ChatWindow({
    conversation,
    onNewConversation,
}) {
    const { user } = useAuth();

    const [msgs, setMsgs] = useState([]);
    const [text, setText] = useState("");
    const [typing, setTyping] = useState(false);
    const [emoji, setEmoji] = useState(false);
    const [q, setQ] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [media, setMedia] = useState(null);
    const [recording, setRecording] = useState(false);

    const rec = useRef(null);
    const chunks = useRef([]);
    const bottom = useRef(null);

    /*
     * Join conversation
     */
    useEffect(() => {
        if (!conversation?._id) return;

        socket.emit("join", conversation._id);

        loadMessages();

        api.post(`/messages/${conversation._id}/delivered`).catch(
            () => {}
        );

        api.post(`/messages/${conversation._id}/read`).catch(
            () => {}
        );
    }, [conversation]);

    /*
     * Socket events
     */
    useEffect(() => {
        const onMessage = (message) => {
            if (
                message.conversation === conversation?._id ||
                message.conversation?._id === conversation?._id
            ) {
                setMsgs((prev) => {
                    const exists = prev.some(
                        (item) => item._id === message._id
                    );

                    if (exists) {
                        return prev;
                    }

                    return [...prev, message];
                });
            }
        };

        const onTyping = (data) => {
            if (data.conversation === conversation?._id) {
                setTyping(data.typing);
            }
        };

        socket.on("message", onMessage);
        socket.on("typing", onTyping);

        return () => {
            socket.off("message", onMessage);
            socket.off("typing", onTyping);
        };
    }, [conversation]);

    /*
     * Scroll to bottom
     */
    useEffect(() => {
        bottom.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [msgs]);

    /*
     * Load messages
     */
    async function loadMessages() {
        try {
            const response = await api.get(
                `/messages/${conversation._id}`
            );

            setMsgs(response.data.messages || response.data || []);
        } catch (error) {
            console.error("Failed to load messages:", error);
        }
    }

    /*
     * Send message
     */
    async function send(type = "text", extra = {}) {
        if (type === "text" && !text.trim()) {
            return;
        }

        try {
            const response = await api.post("/messages", {
                conversation: conversation._id,
                text: type === "text" ? text.trim() : "",
                type,
                ...extra,
            });

            const newMessage = response.data;

            setMsgs((prev) => [...prev, newMessage]);

            socket.emit("message", {
                ...newMessage,
                conversation: conversation._id,
            });

            setText("");
            setEmoji(false);

            socket.emit("typing", {
                conversation: conversation._id,
                typing: false,
            });
        } catch (error) {
            console.error("Failed to send message:", error);
        }
    }

    /*
     * Upload image/file
     */
    async function upload(e) {
        const file = e.target.files?.[0];

        if (!file) {
            return;
        }

        setMedia(file);

        try {
            const formData = new FormData();

            formData.append("file", file);

            const response = await api.post(
                "/upload",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            await send(
                file.type.startsWith("image/")
                    ? "image"
                    : "file",
                {
                    fileUrl: response.data.url,
                    fileName: file.name,
                }
            );
        } catch (error) {
            console.error("Upload failed:", error);
        } finally {
            setMedia(null);
            e.target.value = "";
        }
    }

    /*
     * Search messages
     */
    async function handleSearch() {
        if (!q.trim()) {
            setSearchResults([]);
            return;
        }

        try {
            const response = await api.get(
                `/messages/${conversation._id}/search`,
                {
                    params: {
                        q: q.trim(),
                    },
                }
            );

            setSearchResults(
                response.data.messages ||
                response.data ||
                []
            );
        } catch (error) {
            console.error("Message search failed:", error);
        }
    }

    /*
     * Start voice recording
     */
    async function startRec() {
        try {
            const stream =
                await navigator.mediaDevices.getUserMedia({
                    audio: true,
                });

            const recorder = new MediaRecorder(stream);

            rec.current = recorder;
            chunks.current = [];

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunks.current.push(event.data);
                }
            };

            recorder.onstop = async () => {
                try {
                    const blob = new Blob(
                        chunks.current,
                        {
                            type: "audio/webm",
                        }
                    );

                    const file = new File(
                        [blob],
                        "voice.webm",
                        {
                            type: "audio/webm",
                        }
                    );

                    const formData = new FormData();

                    formData.append("file", file);

                    const response = await api.post(
                        "/upload",
                        formData,
                        {
                            headers: {
                                "Content-Type":
                                    "multipart/form-data",
                            },
                        }
                    );

                    await send("audio", {
                        fileUrl: response.data.url,
                        fileName: "voice.webm",
                    });
                } catch (error) {
                    console.error(
                        "Voice upload failed:",
                        error
                    );
                }

                stream
                    .getTracks()
                    .forEach((track) => track.stop());
            };

            recorder.start();

            setRecording(true);
        } catch (error) {
            console.error(
                "Microphone permission failed:",
                error
            );
        }
    }

    /*
     * Stop voice recording
     */
    function stopRec() {
        if (
            rec.current &&
            rec.current.state !== "inactive"
        ) {
            rec.current.stop();
        }

        setRecording(false);
    }

    /*
     * No conversation selected
     */
    if (!conversation) {
        return (
            <div className="chat-empty">
                <h2>Select a chat</h2>
                <p>
                    Select a conversation to start chatting.
                </p>
            </div>
        );
    }

    const otherUser =
        conversation.members?.find(
            (member) =>
                String(member._id) !== String(user?.id)
        );

    const conversationName =
        conversation.name ||
        otherUser?.name ||
        "Chat";

    return (
        <div className="chat-window">
            {/* Header */}
            <div className="chat-header">
                <div>
                    <h3>{conversationName}</h3>

                    {otherUser && (
                        <small>
                            {otherUser.online
                                ? "Online"
                                : otherUser.lastSeen
                                ? `Last seen ${new Date(
                                      otherUser.lastSeen
                                  ).toLocaleString()}`
                                : "Offline"}
                        </small>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => {
                        const name = window.prompt(
                            "Group name"
                        );

                        if (
                            name &&
                            name.trim() &&
                            onNewConversation
                        ) {
                            onNewConversation(name.trim());
                        }
                    }}
                >
                    Group
                </button>
            </div>

            {/* Message Search */}
            <div className="message-search">
                <input
                    type="text"
                    placeholder="Search messages..."
                    value={q}
                    onChange={(e) =>
                        setQ(e.target.value)
                    }
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            handleSearch();
                        }
                    }}
                />

                <button
                    type="button"
                    onClick={handleSearch}
                >
                    Search
                </button>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
                <div className="search-results">
                    {searchResults.map((item) => (
                        <div
                            key={item._id}
                            className="search-result"
                        >
                            {item.text}
                        </div>
                    ))}
                </div>
            )}

            {/* Messages */}
            <div className="messages">
                {msgs.map((message) => (
                    <Message
                        key={message._id}
                        m={message}
                        mine={
                            String(
                                message.sender?._id ||
                                message.sender
                            ) === String(user?.id)
                        }
                        setMsgs={setMsgs}
                    />
                ))}

                {typing && (
                    <div className="typing">
                        Typing...
                    </div>
                )}

                <div ref={bottom} />
            </div>

            {/* Media preview */}
            {media && (
                <div className="media-preview">
                    Selected: {media.name}
                </div>
            )}

            {/* Emoji Picker */}
            {emoji && (
                <div className="emoji-picker">
                    <EmojiPicker
                        onEmojiClick={(emojiData) => {
                            setText(
                                (current) =>
                                    current +
                                    emojiData.emoji
                            );
                        }}
                    />
                </div>
            )}

            {/* Message Input */}
            <div className="chat-input">
                <label className="file-button">
                    📎

                    <input
                        type="file"
                        hidden
                        accept="image/*,.pdf,.doc,.docx,.txt"
                        onChange={upload}
                    />
                </label>

                <button
                    type="button"
                    onClick={() =>
                        setEmoji((current) => !current)
                    }
                >
                    😊
                </button>

                <input
                    type="text"
                    value={text}
                    placeholder="Message..."
                    onChange={(e) => {
                        setText(e.target.value);

                        socket.emit("typing", {
                            conversation:
                                conversation._id,
                            typing: true,
                        });
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            send();
                        }
                    }}
                />

                <button
                    type="button"
                    onClick={
                        recording
                            ? stopRec
                            : startRec
                    }
                >
                    {recording ? "Stop" : "🎙️"}
                </button>

                <button
                    type="button"
                    onClick={() => send()}
                >
                    Send
                </button>
            </div>
        </div>
    );
}

/*
 * Individual message
 */
function Message({ m, mine, setMsgs }) {
    /*
     * Edit
     */
    const edit = async () => {
        if (m.deleted) {
            return;
        }

        const newText = window.prompt(
            "Edit message",
            m.text || ""
        );

        if (
            !newText ||
            newText.trim() === "" ||
            newText === m.text
        ) {
            return;
        }

        try {
            const response = await api.put(
                `/messages/${m._id}`,
                {
                    text: newText.trim(),
                }
            );

            setMsgs((prev) =>
                prev.map((item) =>
                    item._id === m._id
                        ? response.data
                        : item
                )
            );
        } catch (error) {
            console.error(
                "Message edit failed:",
                error
            );
        }
    };

    /*
     * Delete
     */
    const remove = async () => {
        if (m.deleted) {
            return;
        }

        const confirmed = window.confirm(
            "Delete message?"
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await api.delete(
                `/messages/${m._id}`
            );

            setMsgs((prev) =>
                prev.map((item) =>
                    item._id === m._id
                        ? response.data
                        : item
                )
            );
        } catch (error) {
            console.error(
                "Message delete failed:",
                error
            );
        }
    };

    /*
     * Render message content
     */
    function renderContent() {
        if (m.deleted) {
            return (
                <span className="deleted-message">
                    Message deleted
                </span>
            );
        }

        if (m.type === "image") {
            return (
                <img
                    src={m.fileUrl}
                    alt={m.fileName || "Image"}
                    className="message-image"
                />
            );
        }

        if (m.type === "audio") {
            return (
                <audio
                    controls
                    src={m.fileUrl}
                />
            );
        }

        if (m.type === "file") {
            return (
                <a
                    href={m.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                >
                    📄 {m.fileName || "Download file"}
                </a>
            );
        }

        return <span>{m.text}</span>;
    }

    return (
        <div
            className={`message-row ${
                mine ? "mine" : "other"
            }`}
        >
            <div className="message-bubble">
                {renderContent()}

                {mine && !m.deleted && (
                    <div className="message-actions">
                        <button
                            type="button"
                            onClick={edit}
                        >
                            Edit
                        </button>

                        <button
                            type="button"
                            onClick={remove}
                        >
                            Delete
                        </button>
                    </div>
                )}

                {mine && !m.deleted && (
                    <span className="message-status">
                        {m.readBy?.length > 1
                            ? "✓✓"
                            : m.delivered
                            ? "✓"
                            : "✓"}
                    </span>
                )}
            </div>
        </div>
    );
}

