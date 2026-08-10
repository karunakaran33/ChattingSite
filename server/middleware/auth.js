const jwt=require('jsonwebtoken');
module.exports=(req,res,next)=>{try{const token=(req.headers.authorization||'').split(' ')[1];if(!token)throw Error();req.user=jwt.verify(token,process.env.JWT_SECRET);next();}catch(e){res.status(401).json({message:'Unauthorized'});}};
module.exports.admin=(req,res,next)=>{if(req.user.role!=='admin')return res.status(403).json({message:'Admin only'});next();};
