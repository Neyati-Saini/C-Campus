import Notification from "../models/Notification.js";
export async function list(req,res,next){try{const items=await Notification.find({user:req.user._id}).sort({createdAt:-1}).limit(50);const unread=await Notification.countDocuments({user:req.user._id,readAt:null});res.json({items,unread});}catch(e){next(e);}}
export async function markRead(req,res,next){try{const item=await Notification.findOneAndUpdate({_id:req.params.id,user:req.user._id},{readAt:new Date()},{new:true});if(!item)return res.status(404).json({message:"Notification not found."});res.json({item});}catch(e){next(e);}}

export async function markAllRead(req,res,next){try{const result=await Notification.updateMany({user:req.user._id,readAt:null},{readAt:new Date()});res.json({message:"All notifications marked as read.",modifiedCount:result.modifiedCount});}catch(e){next(e);}}
