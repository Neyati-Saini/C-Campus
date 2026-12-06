import Conversation from "../models/Conversation.js";
import Application from "../models/Application.js";
import Booking from "../models/Booking.js";
import CollaborationRequest from "../models/CollaborationRequest.js";
import MarketplaceInquiry from "../models/MarketplaceInquiry.js";
async function syncAcceptedChats(userId){
 const [apps,bookings,collabs,inquiries]=await Promise.all([
  Application.find({status:"accepted"}).populate("listing","owner"),
  Booking.find({status:"confirmed"}).populate("listing","owner"),
  CollaborationRequest.find({status:"accepted",$or:[{requester:userId},{owner:userId}]}),
  MarketplaceInquiry.find({status:"accepted",$or:[{requester:userId},{owner:userId}]})
 ]);
 for(const x of apps)if(x.listing?.owner&&(String(x.applicant)===String(userId)||String(x.listing.owner._id||x.listing.owner)===String(userId)))await Conversation.findOneAndUpdate({requestType:"application",requestId:x._id},{$setOnInsert:{requestType:"application",requestId:x._id,listing:x.listing._id,participants:[x.applicant,x.listing.owner]}},{upsert:true});
 for(const x of bookings)if(x.listing?.owner&&(String(x.requester)===String(userId)||String(x.listing.owner._id||x.listing.owner)===String(userId)))await Conversation.findOneAndUpdate({requestType:"booking",requestId:x._id},{$setOnInsert:{requestType:"booking",requestId:x._id,listing:x.listing._id,participants:[x.requester,x.listing.owner]}},{upsert:true});
 for(const x of collabs)await Conversation.findOneAndUpdate({requestType:"collaboration",requestId:x._id},{$setOnInsert:{requestType:"collaboration",requestId:x._id,listing:x.listing,participants:[x.requester,x.owner]}},{upsert:true});
 for(const x of inquiries)await Conversation.findOneAndUpdate({requestType:"marketplace",requestId:x._id},{$setOnInsert:{requestType:"marketplace",requestId:x._id,listing:x.listing,participants:[x.requester,x.owner]}},{upsert:true});
}
export async function listChats(req,res,next){try{await syncAcceptedChats(req.user._id);const items=await Conversation.find({participants:req.user._id}).sort({lastMessageAt:-1}).populate("listing","title type").populate("participants","name email").populate("messages.sender","name");res.json({items});}catch(e){next(e);}}
export async function getChat(req,res,next){try{const item=await Conversation.findOne({_id:req.params.id,participants:req.user._id}).populate("listing","title type").populate("participants","name email").populate("messages.sender","name");if(!item)return res.status(404).json({message:"Conversation not found."});res.json({conversation:item});}catch(e){next(e);}}
export async function sendMessage(req,res,next){try{const text=String(req.body.text||"").trim();if(!text||text.length>3000)return res.status(400).json({message:"Message must contain 1–3000 characters."});const chat=await Conversation.findOne({_id:req.params.id,participants:req.user._id});if(!chat)return res.status(404).json({message:"Conversation not found."});chat.messages.push({sender:req.user._id,text});chat.lastMessageAt=new Date();await chat.save();await chat.populate("messages.sender","name");res.status(201).json({message:chat.messages[chat.messages.length-1]});}catch(e){next(e);}}
