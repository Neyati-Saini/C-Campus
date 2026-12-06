import mongoose from "mongoose";
const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  amount: { type: Number, required: true, min: 0.01 },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  splits: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, amount: { type: Number, min: 0 } }],
  note: { type: String, default: "", maxlength: 500 }
}, { timestamps: true });
const settlementSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true, min: 0.01 },
  note: { type: String, default: "", maxlength: 300 },
  settledAt: { type: Date, default: Date.now }
}, { timestamps: true });
const groupSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  expenses: [expenseSchema],
  settlements: [settlementSchema]
}, { timestamps: true });
export default mongoose.model("ExpenseGroup", groupSchema);
