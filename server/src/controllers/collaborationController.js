import Conversation from "../models/Conversation.js";
import Listing from "../models/Listing.js";
import CollaborationRequest from "../models/CollaborationRequest.js";
import Notification from "../models/Notification.js";
const clean = (v, max = 1200) => String(v ?? "").trim().slice(0, max);
export async function requestCollaboration(req, res, next) {
  try {
    const item = await Listing.findOne({ _id: req.params.id, type: { $in: ["skills", "projects"] }, status: "active" });
    if (!item) return res.status(404).json({ message: "Skill or project listing not found." });
    if (item.owner.equals(req.user._id)) return res.status(400).json({ message: "You cannot request to join your own listing." });
    const request = await CollaborationRequest.create({ type: item.type, listing: item._id, requester: req.user._id, owner: item.owner, message: clean(req.body.message) });
    await Notification.create({ user: item.owner, title: item.type === "skills" ? "New skill exchange request" : "New project team request", body: `${req.user.name} sent a request for ${item.title}.`, href: "/activity" });
    res.status(201).json({ request, message: "Request sent successfully." });
  } catch (e) { if (e.code === 11000) return res.status(409).json({ message: "You have already sent a request for this listing." }); next(e); }
}
export async function myCollaborationRequests(req, res, next) {
  try {
    const [sent, received] = await Promise.all([
      CollaborationRequest.find({ requester: req.user._id }).sort({ createdAt: -1 }).populate("listing", "title type category status").populate("owner", "name email"),
      CollaborationRequest.find({ owner: req.user._id }).sort({ createdAt: -1 }).populate("listing", "title type category status").populate("requester", "name email")
    ]);
    res.json({ sent, received });
  } catch (e) { next(e); }
}
export async function updateCollaborationRequest(req, res, next) {
  try {
    const request = await CollaborationRequest.findById(req.params.requestId).populate("listing", "title");
    if (!request) return res.status(404).json({ message: "Request not found." });
    if (!request.owner.equals(req.user._id)) return res.status(403).json({ message: "Only the listing owner can review this request." });
    const status = String(req.body.status || "");
    if (!["accepted", "rejected"].includes(status)) return res.status(400).json({ message: "Choose accepted or rejected." });
    if (request.status !== "pending") return res.status(409).json({ message: "This request has already been reviewed." });
    request.status = status; await request.save(); if(status === "accepted") await Conversation.findOneAndUpdate({requestType:"collaboration",requestId:request._id},{$setOnInsert:{requestType:"collaboration",requestId:request._id,listing:request.listing._id,participants:[request.requester,request.owner]}},{upsert:true,new:true});
    await Notification.create({ user: request.requester, title: "Collaboration request updated", body: `Your request for ${request.listing.title} was ${status}.`, href: "/profile" });
    res.json({ request, message: `Request ${status}.` });
  } catch (e) { next(e); }
}
