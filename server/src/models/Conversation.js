import mongoose from "mongoose";
const messageSchema = new mongoose.Schema({ sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, text: { type: String, required: true, trim: true, maxlength: 3000 }, createdAt: { type: Date, default: Date.now } }, { _id: true });
const schema = new mongoose.Schema({ requestType: { type: String, enum: ["application", "booking", "collaboration", "marketplace"], required: true }, requestId: { type: mongoose.Schema.Types.ObjectId, required: true }, listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true }, participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }], messages: [messageSchema], lastMessageAt: { type: Date, default: Date.now } }, { timestamps: true });
schema.index({ requestType: 1, requestId: 1 }, { unique: true }); schema.index({ participants: 1, lastMessageAt: -1 });
export default mongoose.model("Conversation", schema);
