const multer=require('multer');
const cloudinary=require('cloudinary').v2;
const {CloudinaryStorage}=(()=>{try{return require('multer-storage-cloudinary')}catch(e){return {CloudinaryStorage:null}}})();
cloudinary.config({cloud_name:process.env.CLOUDINARY_CLOUD_NAME,api_key:process.env.CLOUDINARY_API_KEY,api_secret:process.env.CLOUDINARY_API_SECRET});
let upload;
if(CloudinaryStorage){const storage=new CloudinaryStorage({cloudinary,params:{folder:'chatting-site',resource_type:'auto'}});upload=multer({storage});}else upload=multer({dest:'uploads/'});
module.exports=upload;
