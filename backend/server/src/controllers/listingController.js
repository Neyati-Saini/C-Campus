import Listing from "../models/Listing.js";
import Application from "../models/Application.js";
import Booking from "../models/Booking.js";
import Notification from "../models/Notification.js";
import Upload from "../models/Upload.js";
import User from "../models/User.js";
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
export async function getOne(req,res,next){try{const item=await Listing.findById(req.params.id).populate("owner","name campus course");if(!item)return res.status(404).json({message:"Listing not found."});res.json({item});}catch(e){next(e);}}
export async function create(req,res,next){
  try{
    const {type,title,org,category,location,price,desc,tone,metadata}=req.body;
    if(!TYPES.includes(type))return res.status(400).json({message:"Invalid listing type."});
    if(str(title,140).length<3||str(desc).length<8)return res.status(400).json({message:"Title and description are required."});
    const meta=metadata&&typeof metadata==="object"?{...metadata}:{};
    const uploadIds=Array.isArray(meta.uploads)?meta.uploads.slice(0,9):[];
    if(uploadIds.length){
      const files=await Upload.find({ _id:{$in:uploadIds}, owner:req.user._id }).select('originalName mimeType size url');
      meta.attachments=files.map(f=>({name:f.originalName,mimeType:f.mimeType,size:f.size,url:f.url}));
    }
    delete meta.uploads;
    const item=await Listing.create({type,title:str(title,140),org:str(org,140),category:str(category,80)||"General",location:str(location,140),price:str(price,80),desc:str(desc),tone:["violet","cyan","orange","pink","green","blue"].includes(tone)?tone:"violet",metadata:meta,owner:req.user._id});
    if(type==='skills'){
      const users=await User.find({_id:{$ne:req.user._id}}).select('_id');
      const docs=users.map(u=>({user:u._id,title:'New skill offered',body:`${req.user.name} added a skill: ${item.title}.`,href:'/skills'}));
      if(docs.length){await Notification.insertMany(docs);const io=req.app.get('io');for(const doc of docs)io?.to(String(doc.user)).emit('notification:new',{title:doc.title,body:doc.body,href:doc.href});}
    }
    res.status(201).json({item,message:"Listing created."});
  }catch(e){next(e);}
}
export async function update(req,res,next){
  try{const item=await Listing.findById(req.params.id);if(!item)return res.status(404).json({message:"Listing not found."});if(!item.owner.equals(req.user._id))return res.status(403).json({message:"You can only edit your own listing."});
  for(const k of ["title","org","category","location","price","desc"])if(req.body[k]!==undefined)item[k]=str(req.body[k],k==="desc"?3000:140);
  if(req.body.metadata && Array.isArray(req.body.metadata.uploads)){
    const files=await Upload.find({_id:{$in:req.body.metadata.uploads.slice(0,9)},owner:req.user._id}).select('originalName mimeType size url');
    item.metadata={...(item.metadata||{}),attachments:files.map(f=>({name:f.originalName,mimeType:f.mimeType,size:f.size,url:f.url}))};
  }
  if(["active","closed"].includes(req.body.status))item.status=req.body.status;await item.save();res.json({item});}catch(e){next(e);}
}
export async function remove(req,res,next){
  try{const item=await Listing.findById(req.params.id);if(!item)return res.status(404).json({message:"Listing not found."});if(!item.owner.equals(req.user._id))return res.status(403).json({message:"You can only delete your own listing."});await item.deleteOne();await Application.deleteMany({listing:item._id});await Booking.deleteMany({listing:item._id});res.json({message:"Listing deleted."});}catch(e){next(e);}
}
export async function apply(req,res,next){
  try{const item=await Listing.findOne({_id:req.params.id,type:"opportunities",status:"active"});if(!item)return res.status(404).json({message:"Opportunity not found."});if(item.owner.equals(req.user._id))return res.status(400).json({message:"You cannot apply to your own opportunity."});
  const application=await Application.create({listing:item._id,applicant:req.user._id,message:str(req.body.message,2000)});const notification=await Notification.create({user:item.owner,title:"New application",body:`${req.user.name} applied to ${item.title}.`,href:"/activity"});req.app.get('io')?.to(String(item.owner)).emit('notification:new',{title:notification.title,body:notification.body,href:notification.href});res.status(201).json({application,message:"Application submitted."});
  }catch(e){if(e.code===11000)return res.status(409).json({message:"You have already applied."});next(e);}
}
export async function applications(req,res,next){try{const items=await Application.find({applicant:req.user._id}).sort({createdAt:-1}).populate("listing","title type category status");res.json({items});}catch(e){next(e);}}
export async function book(req,res,next){
  try{const item=await Listing.findOne({_id:req.params.id,type:"rentals",status:"active"});if(!item)return res.status(404).json({message:"Rental not found."});if(item.owner.equals(req.user._id))return res.status(400).json({message:"You cannot book your own rental."});
  const startDate=req.body.startDate?new Date(req.body.startDate):undefined,endDate=req.body.endDate?new Date(req.body.endDate):undefined;if((startDate&&Number.isNaN(startDate.getTime()))||(endDate&&Number.isNaN(endDate.getTime()))||(startDate&&endDate&&endDate<=startDate))return res.status(400).json({message:'Enter valid rental dates; end date must be after start date.'});const booking=await Booking.create({listing:item._id,requester:req.user._id,startDate,endDate,message:str(req.body.message,1500)});const notification=await Notification.create({user:item.owner,title:"New rental request",body:`${req.user.name} requested ${item.title}.`,href:"/activity"});req.app.get('io')?.to(String(item.owner)).emit('notification:new',{title:notification.title,body:notification.body,href:notification.href});res.status(201).json({booking,message:"Booking request sent."});
  }catch(e){next(e);}
}
export async function bookings(req,res,next){try{const items=await Booking.find({requester:req.user._id}).sort({createdAt:-1}).populate("listing","title type category status");res.json({items});}catch(e){next(e);}}

export async function withdrawApplication(req,res,next){try{const a=await Application.findOne({_id:req.params.id,applicant:req.user._id});if(!a)return res.status(404).json({message:'Application not found.'});if(!['submitted','reviewing'].includes(a.status))return res.status(400).json({message:'This application can no longer be withdrawn.'});a.status='withdrawn';await a.save();res.json({application:a,message:'Application withdrawn.'});}catch(e){next(e);}}
