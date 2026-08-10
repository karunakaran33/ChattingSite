const mongoose=require('mongoose');
const schema=new mongoose.Schema({name:{type:String,required:true,trim:true},email:{type:String,required:true,unique:true,lowercase:true,trim:true},password:{type:String,required:true},profileImage:{type:String,default:''},isOnline:{type:Boolean,default:false},lastSeen:{type:Date},role:{type:String,enum:['user','admin'],default:'user'},blockedUsers:[{type:mongoose.Schema.Types.ObjectId,ref:'User'}]},{timestamps:true});
module.exports=mongoose.model('User',schema);
