import mongoose from 'mongoose';
const schema=new mongoose.Schema({owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},title:{type:String,required:true,trim:true,maxlength:120},description:{type:String,default:'',maxlength:1200},startsAt:{type:Date,required:true,index:true},endsAt:{type:Date},location:{type:String,default:'',maxlength:160},visibility:{type:String,enum:['private','campus'],default:'private'}},{timestamps:true});
schema.index({visibility:1,startsAt:1});export default mongoose.model('CampusEvent',schema);
