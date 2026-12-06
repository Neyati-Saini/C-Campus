import mongoose from "mongoose";
const schema = new mongoose.Schema({
  type: { type: String, enum: ["skills", "projects"], required: true, index: true },
  listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true, index: true },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  message: { type: String, default: "", maxlength: 1200 },
  status: { type: String, enum: ["pending", "accepted", "rejected", "cancelled"], default: "pending", index: true }
}, { timestamps: true });
schema.index({ listing: 1, requester: 1 }, { unique: true });
export default mongoose.model("CollaborationRequest", schema);
