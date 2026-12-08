import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  conversationKey: { type: String, required: true, index: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, default: '', trim: true, maxlength: 4000 },
  attachments: [{ name:String, mimeType:String, size:Number, url:String }],
  readAt: { type: Date, default: null }
}, { timestamps: true });
schema.index({ conversationKey: 1, createdAt: -1 });
export default mongoose.model('Message', schema);
