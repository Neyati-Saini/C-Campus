import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, default: '', maxlength: 1500 },
  status: { type: String, enum: ['pending','accepted','rejected','cancelled','completed'], default: 'pending' }
}, { timestamps: true });
schema.index({ listing: 1, requester: 1 }, { unique: true });
export default mongoose.model('SkillRequest', schema);
