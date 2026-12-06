import Listing from "../models/Listing.js";
import Report from "../models/Report.js";
import Notification from "../models/Notification.js";
export async function createReport(req, res, next) {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found." });
    if (listing.owner.equals(req.user._id)) return res.status(400).json({ message: "You cannot report your own listing." });
    const reason = String(req.body.reason || "").trim().slice(0, 1000);
    if (reason.length < 8) return res.status(400).json({ message: "Please provide a reason (at least 8 characters)." });
    const existing = await Report.findOne({ reporter: req.user._id, listing: listing._id, status: "open" });
    if (existing) return res.status(409).json({ message: "You have already reported this listing. Admin will review it." });
    const report = await Report.create({ reporter: req.user._id, listing: listing._id, owner: listing.owner, reason });
    res.status(201).json({ report, message: "Report submitted to the C.Campus admin team." });
  } catch (e) { next(e); }
}
