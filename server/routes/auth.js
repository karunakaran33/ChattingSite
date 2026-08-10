const r=require('express').Router(),c=require('../controllers/auth'),a=require('../middleware/auth');r.post('/register',c.register);r.post('/login',c.login);r.get('/me',a,c.me);module.exports=r;
