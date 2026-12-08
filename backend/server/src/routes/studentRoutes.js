import {Router} from 'express';
import User from '../models/User.js';
import {requireAuth} from '../middleware/auth.js';
const r=Router();r.use(requireAuth);r.get('/',async(req,res,next)=>{try{const q=String(req.query.q||'').trim().slice(0,80);if(q.length<2)return res.json({items:[]});const items=await User.find({_id:{$ne:req.user._id},emailVerified:true,$or:[{name:{$regex:q,$options:'i'}},{email:{$regex:q,$options:'i'}}]}).select('name email course year avatarUrl').limit(15).lean();res.json({items});}catch(e){next(e);}});export default r;
