import User from "../models/User.js";
import Listing from "../models/Listing.js";
import Application from "../models/Application.js";
import Booking from "../models/Booking.js";
import CollaborationRequest from "../models/CollaborationRequest.js";
import Notification from "../models/Notification.js";
import Report from "../models/Report.js";
import MarketplaceInquiry from "../models/MarketplaceInquiry.js";

export async function overview(_req, res, next) {
  try {
    const [users, activeUsers, listings, activeListings, applications, bookings, collaborationRequests, marketplaceInquiries] = await Promise.all([
      User.countDocuments({ role: "student" }), User.countDocuments({ isActive: { $ne: false }, role: "student" }), Listing.countDocuments(), Listing.countDocuments({ status: "active" }), Application.countDocuments(), Booking.countDocuments(), CollaborationRequest.countDocuments(), MarketplaceInquiry.countDocuments()
    ]);
    res.json({ stats: { users, activeUsers, listings, activeListings, applications, bookings, collaborationRequests, marketplaceInquiries } });
  } catch (e) { next(e); }
}
export async function users(_req, res, next) {
  try { const items = await User.find({ role: "student" }).select("name email emailVerified isActive createdAt").sort({ createdAt: -1 }).limit(300); res.json({ items }); }
  catch (e) { next(e); }
}
export async function listings(_req, res, next) {
  try { const items = await Listing.find().populate("owner", "name email").sort({ createdAt: -1 }).limit(300); res.json({ items }); }
  catch (e) { next(e); }
}
export async function reports(_req, res, next) {
  try { const items = await Report.find().populate("reporter", "name email").populate("owner", "name email").populate("listing", "title type status").sort({ createdAt: -1 }).limit(300); res.json({ items }); }
  catch (e) { next(e); }
}
export async function updateReport(req, res, next) {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found." });
    const status = String(req.body.status || "");
    if (!["reviewed", "dismissed"].includes(status)) return res.status(400).json({ message: "Choose reviewed or dismissed." });
    report.status = status; await report.save();
    res.json({ report, message: `Report marked ${status}.` });
  } catch (e) { next(e); }
}
export async function moderateUser(req, res, next) {
  try {
    const user = await User.findOne({ _id: req.params.id, role: "student" });
    if (!user) return res.status(404).json({ message: "Student account not found." });
    user.isActive = Boolean(req.body.isActive); await user.save();
    if (!user.isActive) await Notification.create({ user: user._id, title: "Account access disabled", body: "Your C.Campus account has been disabled by an administrator. Contact campus support if you believe this is an error.", href: "/settings" });
    res.json({ user: { id: user._id, name: user.name, email: user.email, isActive: user.isActive }, message: `Account ${user.isActive ? "enabled" : "disabled"}.` });
  } catch (e) { next(e); }
}
export async function moderateListing(req, res, next) {
  try {
    const item = await Listing.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Listing not found." });
    const status = String(req.body.status || "");
    if (!['active', 'closed'].includes(status)) return res.status(400).json({ message: "Choose active or closed." });
    item.status = status; await item.save();
    await Notification.create({ user: item.owner, title: "Listing moderation update", body: `Your listing “${item.title}” was marked ${status} by an administrator.`, href: "/profile" });
    res.json({ item, message: `Listing marked ${status}.` });
  } catch (e) { next(e); }
}
export async function deleteListing(req, res, next) {
  try {
    const item = await Listing.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Listing not found." });
    await Promise.all([Application.deleteMany({ listing: item._id }), Booking.deleteMany({ listing: item._id }), CollaborationRequest.deleteMany({ listing: item._id }), MarketplaceInquiry.deleteMany({ listing: item._id })]);
    await item.deleteOne();
    await Notification.create({ user: item.owner, title: "Listing removed", body: `Your listing “${item.title}” was removed by an administrator.`, href: "/profile" });
    res.json({ message: "Listing and its related requests were removed." });
  } catch (e) { next(e); }
}
