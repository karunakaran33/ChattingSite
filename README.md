# ChatApp Pro
React + Node.js + Express + MongoDB + Socket.IO chat application.

## Features
Profile image/file/image/audio upload, groups, user search, message search, edit/delete, delivered/read status, unread-ready message model, emoji picker, voice recording, browser notifications-ready architecture, block users, last seen, paginated/infinite-load-ready messages, dark mode, responsive UI, admin panel, Cloudinary upload and deployment-ready environment files.

## Setup
1. Install Node.js and MongoDB Community Server.
2. `cd server && copy .env.example .env && npm install && npm run dev`
3. `cd client && copy .env.example .env && npm install && npm run dev`
4. Open http://localhost:5173

## Cloudinary
For cloud uploads, create a free Cloudinary account and put CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in server/.env.

## Admin
Set ADMIN_EMAIL in server/.env before registering that email. That account receives role=admin.

## Notes
- Voice messages use browser MediaRecorder and are uploaded as audio files.
- Browser notifications require permission and can be added with the Notification API.
- For production, use HTTPS, secure cookies/token strategy, validation, rate limiting, file-size/type restrictions, and a proper object-storage policy.
