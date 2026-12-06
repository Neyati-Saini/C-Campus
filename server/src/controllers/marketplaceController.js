import Conversation from "../models/Conversation.js";
import Listing from "../models/Listing.js";
import MarketplaceInquiry from "../models/MarketplaceInquiry.js";
import Notification from "../models/Notification.js";
const clean = value => String(value ?? "").trim().slice(0, 1500);
export async function createInquiry(req, res, next) {
  try {
    const listing = await Listing.findOne({ _id: req.params.id, type: "marketplace", status: "active" });
    if (!listing) return res.status(404).json({ message: "Marketplace listing not found." });
    if (listing.owner.equals(req.user._id)) return res.status(400).json({ message: "You cannot contact yourself about your own listing." });
    const message = clean(req.body.message);
    if (message.length < 5) return res.status(400).json({ message: "Write a short message for the seller (at least 5 characters)." });
    const inquiry = await MarketplaceInquiry.create({ listing: listing._id, requester: req.user._id, owner: listing.owner, message });
    await Notification.create({ user: listing.owner, title: "New marketplace inquiry", body: `${req.user.name} is interested in ${listing.title}.`, href: "/profile" });
    res.status(201).json({ inquiry, message: "Your message has been sent to the seller." });
  } catch (e) { if (e.code === 11000) return res.status(409).json({ message: "You have already contacted the seller about this listing." }); next(e); }
}
export async function myInquiries(req, res, next) {
  try {
    const [sent, received] = await Promise.all([
      MarketplaceInquiry.find({ requester: req.user._id }).sort({ createdAt: -1 }).populate("listing", "title type status").populate("owner", "name email"),
      MarketplaceInquiry.find({ owner: req.user._id }).sort({ createdAt: -1 }).populate("listing", "title type status").populate("requester", "name email")
    ]);
    res.json({ sent, received });
  } catch (e) { next(e); }
}
export async function reviewInquiry(req, res, next) {
  try {
    const inquiry = await MarketplaceInquiry.findById(req.params.id).populate("listing", "title");
    if (!inquiry) return res.status(404).json({ message: "Marketplace inquiry not found." });
    if (!inquiry.owner.equals(req.user._id)) return res.status(403).json({ message: "Only the seller can review this inquiry." });
    if (inquiry.status !== "pending") return res.status(409).json({ message: "This inquiry has already been reviewed." });
    const status = String(req.body.status || "");
    if (!["accepted", "rejected"].includes(status)) return res.status(400).json({ message: "Choose accepted or rejected." });
    inquiry.status = status; await inquiry.save(); if(status === "accepted") await Conversation.findOneAndUpdate({requestType:"marketplace",requestId:inquiry._id},{$setOnInsert:{requestType:"marketplace",requestId:inquiry._id,listing:inquiry.listing._id,participants:[inquiry.requester,inquiry.owner]}},{upsert:true,new:true});
    await Notification.create({ user: inquiry.requester, title: "Marketplace inquiry updated", body: `The seller ${status} your inquiry for ${inquiry.listing.title}.`, href: "/profile" });
    res.json({ inquiry, message: `Inquiry ${status}.` });
  } catch (e) { next(e); }
}
