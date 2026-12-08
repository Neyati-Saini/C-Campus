import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  filename: { type: String, required: true, unique: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  url: { type: String, required: true },
  purpose: { type: String, enum: ['avatar','marketplace','rental','project','opportunity','attachment','other'], default: 'other' }
}, { timestamps: true });
export default mongoose.model('Upload', schema);
