import mongoose from "mongoose";
const schema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  message: { type: String, default: "", maxlength: 2000 },
  status: { type: String, enum: ["submitted","reviewing","accepted","rejected","withdrawn"], default: "submitted" }
}, { timestamps: true });
schema.index({ listing: 1, applicant: 1 }, { unique: true });
export default mongoose.model("Application", schema);