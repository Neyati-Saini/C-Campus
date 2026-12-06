import mongoose from "mongoose";
const schema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  startDate: Date, endDate: Date,
  message: { type: String, default: "", maxlength: 1500 },
  status: { type: String, enum: ["requested","confirmed","declined","cancelled","completed"], default: "requested" }
}, { timestamps: true });
schema.index({ listing: 1, requester: 1 }, { unique: true });
export default mongoose.model("Booking", schema);