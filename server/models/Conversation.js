const mongoose=require('mongoose');
const schema=new mongoose.Schema({type:{type:String,enum:['direct','group'],default:'direct'},members:[{type:mongoose.Schema.Types.ObjectId,ref:'User'}],name:{type:String,default:''},avatar:{type:String,default:''},admin:{type:mongoose.Schema.Types.ObjectId,ref:'User'},lastMessage:{type:mongoose.Schema.Types.ObjectId,ref:'Message'},createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'}},{timestamps:true});
schema.index({members:1,type:1}); module.exports=mongoose.model('Conversation',schema);
