import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  role: { type: String, enum: ["student", "admin"], default: "student", index: true },
  isActive: { type: Boolean, default: true, index: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  bio: { type: String, default: "", maxlength: 500 },
  course: { type: String, default: "", maxlength: 120 },
  year: { type: String, default: "", maxlength: 40 },
  campus: { type: String, default: "", maxlength: 120 },
  avatarUrl: { type: String, default: "" },
  emailVerified: { type: Boolean, default: false },
  settings: {
    theme: { type: String, enum: ["dark", "light"], default: "dark" },
    notifications: { type: Boolean, default: true }
  }
}, { timestamps: true, toJSON: { transform(_doc, ret) { delete ret.passwordHash; delete ret.__v; return ret; } } });

export default mongoose.model("User", userSchema);