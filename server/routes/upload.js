const r=require('express').Router(),a=require('../middleware/auth'),u=require('../utils/upload'),c=require('../controllers/upload');r.post('/',a,u.single('file'),c.upload);module.exports=r;
