import Bookmark from '../models/Bookmark.js';
import Listing from '../models/Listing.js';
export async function listBookmarks(req,res,next){
  try { const items=await Bookmark.find({user:req.user._id}).sort({createdAt:-1}).populate({path:'listing',populate:{path:'owner',select:'name campus'}}); res.json({items:items.filter(x=>x.listing)}); }
  catch(e){next(e);}
}
export async function addBookmark(req,res,next){
  try { const listing=await Listing.findById(req.params.listingId); if(!listing)return res.status(404).json({message:'Listing not found.'}); const item=await Bookmark.findOneAndUpdate({user:req.user._id,listing:listing._id},{user:req.user._id,listing:listing._id},{new:true,upsert:true,setDefaultsOnInsert:true}); res.status(201).json({item,message:'Saved to bookmarks.'}); }
  catch(e){next(e);}
}
export async function removeBookmark(req,res,next){
  try { await Bookmark.findOneAndDelete({user:req.user._id,listing:req.params.listingId}); res.json({message:'Bookmark removed.'}); }
  catch(e){next(e);}
}
