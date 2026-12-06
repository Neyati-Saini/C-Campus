import mongoose from "mongoose";
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, maxlength: 160 },
  body: { type: String, default: "", maxlength: 1000 },
  href: { type: String, default: "/activity" },
  readAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("Notification", schema);