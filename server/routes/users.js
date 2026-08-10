const r=require('express').Router(),c=require('../controllers/users'),a=require('../middleware/auth');r.get('/',a,c.list);r.get('/:id',a,c.profile);r.post('/:id/block',a,c.block);module.exports=r;
