import mongoose from "mongoose";
const schema = new mongoose.Schema({
  type: { type: String, required: true, enum: ["opportunities","marketplace","rentals","skills","projects"], index: true },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  org: { type: String, default: "", trim: true, maxlength: 140 },
  category: { type: String, default: "General", trim: true, maxlength: 80 },
  location: { type: String, default: "", trim: true, maxlength: 140 },
  price: { type: String, default: "", trim: true, maxlength: 80 },
  desc: { type: String, required: true, trim: true, maxlength: 3000 },
  tone: { type: String, enum: ["violet","cyan","orange","pink","green","blue"], default: "violet" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  status: { type: String, enum: ["active","closed"], default: "active", index: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });
schema.index({ title: "text", desc: "text", org: "text", category: "text" });
export default mongoose.model("Listing", schema);