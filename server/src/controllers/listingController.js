import Conversation from "../models/Conversation.js";
import Listing from "../models/Listing.js";
import Application from "../models/Application.js";
import Booking from "../models/Booking.js";
import Notification from "../models/Notification.js";
import CollaborationRequest from "../models/CollaborationRequest.js";
import MarketplaceInquiry from "../models/MarketplaceInquiry.js";
const TYPES=["opportunities","marketplace","rentals","skills","projects"];
const str=(v,n=3000)=>String(v??"").trim().slice(0,n);
export async function list(req,res,next) {
  try {
    const type=req.params.type;if(!TYPES.includes(type))return res.status(400).json({message:"Unknown listing type."});
    const filter={type,status:"active"};
    if(req.query.category&&req.query.category!=="All")filter.category=req.query.category;
    if(req.query.mine==="true"){if(!req.user)return res.status(401).json({message:"Log in to view your listings."});filter.owner=req.user._id;delete filter.status;}
    if(req.query.q)filter.$text={$search:str(req.query.q,100)};
    const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(50,Math.max(1,Number(req.query.limit)||20));
    const [items,total]=await Promise.all([
      Listing.find(filter).sort({createdAt:-1}).skip((page-1)*limit).limit(limit).populate("owner","name campus"),
      Listing.countDocuments(filter)
    ]);
    res.json({items,pagination:{page,limit,total,pages:Math.ceil(total/limit)}});
  }catch(e){next(e);}
}
export async function getOne(req,res,next){try{const item=await Listing.findById(req.params.id).populate("owner","name campus course");if(!item)return res.status(404).json({message:"Listing not found."});let collaborators=[];if(["skills","projects"].includes(item.type)){const CollaborationRequest=(await import("../models/CollaborationRequest.js")).default;collaborators=await CollaborationRequest.find({listing:item._id,status:"accepted"}).populate("requester","name course year").select("requester createdAt");}res.json({item,collaborators});}catch(e){next(e);}}
export async function create(req,res,next){
  try{
    const {type,title,org,category,location,price,desc,tone,metadata}=req.body;
    if(!TYPES.includes(type))return res.status(400).json({message:"Invalid listing type."});
    if(str(title,140).length<3||str(desc).length<8)return res.status(400).json({message:"Title and description are required."});
    const item=await Listing.create({type,title:str(title,140),org:str(org,140),category:str(category,80)||"General",location:str(location,140),price:str(price,80),desc:str(desc),tone:["violet","cyan","orange","pink","green","blue"].includes(tone)?tone:"violet",metadata:metadata&&typeof metadata==="object"?metadata:{},owner:req.user._id});
    res.status(201).json({item,message:"Listing created."});
  }catch(e){next(e);}
}
export async function update(req,res,next){
  try{const item=await Listing.findById(req.params.id);if(!item)return res.status(404).json({message:"Listing not found."});if(!item.owner.equals(req.user._id))return res.status(403).json({message:"You can only edit your own listing."});if(item.metadata?.isDemo)return res.status(403).json({message:"Sample listings are read-only. Create your own listing to make changes."});
  for(const k of ["title","org","category","location","price","desc"])if(req.body[k]!==undefined)item[k]=str(req.body[k],k==="desc"?3000:140);
  if(["active","closed"].includes(req.body.status))item.status=req.body.status;await item.save();res.json({item});}catch(e){next(e);}
}
export async function remove(req,res,next){
  try{const item=await Listing.findById(req.params.id);if(!item)return res.status(404).json({message:"Listing not found."});if(!item.owner.equals(req.user._id))return res.status(403).json({message:"You can only delete your own listing."});if(item.metadata?.isDemo)return res.status(403).json({message:"Sample listings are read-only and cannot be deleted."});await item.deleteOne();await Application.deleteMany({listing:item._id});await Booking.deleteMany({listing:item._id});await CollaborationRequest.deleteMany({listing:item._id});await MarketplaceInquiry.deleteMany({listing:item._id});res.json({message:"Listing deleted."});}catch(e){next(e);}
}
export async function apply(req,res,next){
  try{const item=await Listing.findOne({_id:req.params.id,type:"opportunities",status:"active"});if(!item)return res.status(404).json({message:"Opportunity not found."});if(item.owner.equals(req.user._id))return res.status(400).json({message:"You cannot apply to your own opportunity."});
  const application=await Application.create({listing:item._id,applicant:req.user._id,message:str(req.body.message,2000)});await Notification.create({user:item.owner,title:"New application",body:`${req.user.name} applied to ${item.title}.`,href:"/activity"});res.status(201).json({application,message:"Application submitted."});
  }catch(e){if(e.code===11000)return res.status(409).json({message:"You have already applied."});next(e);}
}
export async function applications(req,res,next){try{const [items,received]=await Promise.all([Application.find({applicant:req.user._id}).sort({createdAt:-1}).populate("listing","title type category status"),Application.find({listing:{$in:await Listing.find({owner:req.user._id,type:"opportunities"}).distinct("_id")}}).sort({createdAt:-1}).populate("listing","title").populate("applicant","name email")]);res.json({items,received});}catch(e){next(e);}}
export async function updateApplication(req,res,next){try{const app=await Application.findById(req.params.applicationId).populate("listing");if(!app)return res.status(404).json({message:"Application not found."});if(!app.listing.owner.equals(req.user._id))return res.status(403).json({message:"Only the opportunity owner can update this application."});const status=String(req.body.status||"");if(!["reviewing","accepted","rejected"].includes(status))return res.status(400).json({message:"Invalid application status."});app.status=status;await app.save();if(status==="accepted")await Conversation.findOneAndUpdate({requestType:"application",requestId:app._id},{$setOnInsert:{requestType:"application",requestId:app._id,listing:app.listing._id,participants:[app.applicant,app.listing.owner]}},{upsert:true,new:true});await Notification.create({user:app.applicant,title:"Application updated",body:`Your application for ${app.listing.title} is ${status}.`,href:"/profile"});res.json({application:app,message:"Application status updated."});}catch(e){next(e);}}
export async function updateBooking(req,res,next){try{const booking=await Booking.findById(req.params.bookingId).populate("listing");if(!booking)return res.status(404).json({message:"Booking not found."});if(!booking.listing.owner.equals(req.user._id))return res.status(403).json({message:"Only the rental owner can update this request."});const status=String(req.body.status||"");if(!["confirmed","declined","completed"].includes(status))return res.status(400).json({message:"Invalid booking status."});booking.status=status;await booking.save();if(status==="confirmed")await Conversation.findOneAndUpdate({requestType:"booking",requestId:booking._id},{$setOnInsert:{requestType:"booking",requestId:booking._id,listing:booking.listing._id,participants:[booking.requester,booking.listing.owner]}},{upsert:true,new:true});await Notification.create({user:booking.requester,title:"Rental request updated",body:`Your request for ${booking.listing.title} is ${status}.`,href:"/profile"});res.json({booking,message:"Booking status updated."});}catch(e){next(e);}}
export async function myListings(req,res,next){try{const items=await Listing.find({owner:req.user._id}).sort({createdAt:-1});res.json({items});}catch(e){next(e);}}
export async function book(req,res,next){
  try{const item=await Listing.findOne({_id:req.params.id,type:"rentals",status:"active"});if(!item)return res.status(404).json({message:"Rental not found."});if(item.owner.equals(req.user._id))return res.status(400).json({message:"You cannot book your own rental."});
  const booking=await Booking.create({listing:item._id,requester:req.user._id,startDate:req.body.startDate||undefined,endDate:req.body.endDate||undefined,message:str(req.body.message,1500)});await Notification.create({user:item.owner,title:"New rental request",body:`${req.user.name} requested ${item.title}.`,href:"/activity"});res.status(201).json({booking,message:"Booking request sent."});
  }catch(e){if(e.code===11000)return res.status(409).json({message:"You already have a booking request for this rental."});next(e);}
}
export async function bookings(req,res,next){try{const [items,received]=await Promise.all([Booking.find({requester:req.user._id}).sort({createdAt:-1}).populate("listing","title type category status"),Booking.find({listing:{$in:await Listing.find({owner:req.user._id,type:"rentals"}).distinct("_id")}}).sort({createdAt:-1}).populate("listing","title").populate("requester","name email")]);res.json({items,received});}catch(e){next(e);}}
