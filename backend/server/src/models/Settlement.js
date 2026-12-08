import mongoose from 'mongoose';
const schema=new mongoose.Schema({group:{type:mongoose.Schema.Types.ObjectId,ref:'ExpenseGroup',required:true,index:true},from:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},to:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},amount:{type:Number,required:true,min:0.01},note:{type:String,default:'',maxlength:500}},{timestamps:true});
export default mongoose.model('Settlement',schema);
