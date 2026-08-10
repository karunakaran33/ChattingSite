const User=require('../models/User');
exports.list=async(req,res)=>{const q=(req.query.search||'').trim();const users=await User.find({_id:{$ne:req.user.id},...(q?{$or:[{name:{$regex:q,$options:'i'}},{email:{$regex:q,$options:'i'}}]}:{})}).select('-password').limit(50);res.json(users);};
exports.block=async(req,res)=>{const u=await User.findById(req.user.id);const id=req.params.id;if(u.blockedUsers.includes(id))u.blockedUsers=u.blockedUsers.filter(x=>x.toString()!==id);else u.blockedUsers.push(id);await u.save();res.json({blocked:u.blockedUsers.includes(id)});};
exports.profile=async(req,res)=>res.json(await User.findById(req.params.id).select('-password'));
