const User=require('../models/User'),Message=require('../models/Message'),Conversation=require('../models/Conversation');
exports.stats=async(req,res)=>res.json({users:await User.countDocuments(),messages:await Message.countDocuments(),conversations:await Conversation.countDocuments()});
exports.users=async(req,res)=>res.json(await User.find().select('-password').sort({createdAt:-1}).limit(200));
exports.deleteUser=async(req,res)=>{await User.findByIdAndDelete(req.params.id);res.json({ok:true});};
