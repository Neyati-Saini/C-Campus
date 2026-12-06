import mongoose from "mongoose";
const schema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, index: true },
  name: { type: String, required: true },
  passwordHash: { type: String, required: true },
  codeHash: { type: String, required: true },
  purpose: { type: String, enum: ["signup", "reset"], default: "signup" },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 }
}, { timestamps: true });
export default mongoose.model("Verification", schema);