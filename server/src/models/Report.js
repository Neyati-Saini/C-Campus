import mongoose from "mongoose";
const schema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true, index: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  reason: { type: String, required: true, trim: true, maxlength: 1000 },
  status: { type: String, enum: ["open", "reviewed", "dismissed"], default: "open", index: true }
}, { timestamps: true });
schema.index({ reporter: 1, listing: 1, status: 1 });
export default mongoose.model("Report", schema);
