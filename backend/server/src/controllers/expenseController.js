import ExpenseGroup from '../models/ExpenseGroup.js';
import Settlement from '../models/Settlement.js';
import User from '../models/User.js';
export async function groups(req,res,next){try{const items=await ExpenseGroup.find({members:req.user._id}).sort({updatedAt:-1}).populate('members','name email').populate('createdBy','name').populate('expenses.paidBy','name').populate('expenses.participants','name');res.json({items});}catch(e){next(e);}}
export async function createGroup(req,res,next){try{const name=String(req.body.name||'').trim();if(name.length<2)return res.status(400).json({message:'Enter a group name.'});const item=await ExpenseGroup.create({name:name.slice(0,120),createdBy:req.user._id,members:[req.user._id]});res.status(201).json({item});}catch(e){next(e);}}
export async function addExpense(req,res,next){try{const group=await ExpenseGroup.findOne({_id:req.params.id,members:req.user._id});if(!group)return res.status(404).json({message:'Expense group not found.'});const title=String(req.body.title||'').trim(),amount=Number(req.body.amount);if(title.length<2||!Number.isFinite(amount)||amount<=0)return res.status(400).json({message:'Enter an expense title and positive amount.'});const memberIds=group.members.map(x=>String(x));const participants=Array.isArray(req.body.participants)&&req.body.participants.length?req.body.participants.map(String):[String(req.user._id)];if(participants.some(id=>!memberIds.includes(id)))return res.status(400).json({message:'Every participant must belong to this group.'});let splits;if(Array.isArray(req.body.splits)&&req.body.splits.length){splits=req.body.splits.map(x=>({member:x.member,amount:Number(x.amount),settled:false}));if(splits.some(x=>!participants.includes(String(x.member))||!Number.isFinite(x.amount)||x.amount<0))return res.status(400).json({message:'Invalid custom split.'});const total=splits.reduce((s,x)=>s+x.amount,0);if(Math.abs(total-amount)>0.01)return res.status(400).json({message:'Custom split amounts must add up to the expense total.'});}else{const share=Math.round((amount/participants.length)*100)/100;splits=participants.map((member,i)=>({member,amount:i===participants.length-1?Math.round((amount-share*(participants.length-1))*100)/100:share,settled:false}));}group.expenses.push({title,amount,paidBy:req.user._id,participants,splits,note:String(req.body.note||'').slice(0,500)});await group.save();res.status(201).json({item:group});}catch(e){next(e);}}
export async function balances(req,res,next){try{const group=await ExpenseGroup.findOne({_id:req.params.id,members:req.user._id}).populate('members','name');if(!group)return res.status(404).json({message:'Expense group not found'});const net=new Map(group.members.map(m=>[String(m._id),0]));for(const expense of group.expenses){for(const split of expense.splits||[]){const id=String(split.member);net.set(id,(net.get(id)||0)-Number(split.amount));}const payer=String(expense.paidBy);net.set(payer,(net.get(payer)||0)+Number(expense.amount));}const settlements=await Settlement.find({group:group._id});for(const s of settlements){const from=String(s.from),to=String(s.to);net.set(from,(net.get(from)||0)+s.amount);net.set(to,(net.get(to)||0)-s.amount);}const members=group.members.map(m=>({userId:String(m._id),name:m.name,net:Math.round((net.get(String(m._id))||0)*100)/100}));res.json({members});}catch(e){next(e);}}
export async function createSettlement(req,res,next){
 try{
  const group=await ExpenseGroup.findOne({_id:req.params.id,members:req.user._id});
  if(!group)return res.status(404).json({message:'Expense group not found'});
  const to=String(req.body.to||''),amount=Number(req.body.amount),from=String(req.user._id);
  if(!group.members.some(x=>String(x)===to)||to===from||!Number.isFinite(amount)||amount<=0)return res.status(400).json({message:'Choose a group member and a valid amount'});
  const net=new Map(group.members.map(id=>[String(id),0]));
  for(const expense of group.expenses||[]){for(const split of expense.splits||[]){const id=String(split.member);net.set(id,(net.get(id)||0)-Number(split.amount||0));}const payer=String(expense.paidBy);net.set(payer,(net.get(payer)||0)+Number(expense.amount||0));}
  const previous=await Settlement.find({group:group._id});
  for(const item of previous){const a=String(item.from),b=String(item.to);net.set(a,(net.get(a)||0)+Number(item.amount));net.set(b,(net.get(b)||0)-Number(item.amount));}
  const debt=Math.max(0,-(net.get(from)||0)),credit=Math.max(0,net.get(to)||0),maxPay=Math.min(debt,credit);
  if(maxPay<=.01)return res.status(409).json({message:'You do not currently owe this member. Check the Who owes whom section.'});
  if(amount-maxPay>.01)return res.status(400).json({message:`The maximum amount you can record for this member is ₹${maxPay.toFixed(2)}.`});
  const item=await Settlement.create({group:group._id,from:req.user._id,to,amount,note:String(req.body.note||'').slice(0,500)});res.status(201).json({settlement:item});
 }catch(e){next(e);}
}
export async function leaveGroup(req,res,next){
 try{
  const group=await ExpenseGroup.findOne({_id:req.params.id,members:req.user._id});
  if(!group)return res.status(404).json({message:'Expense group not found.'});
  const memberId=String(req.user._id),net=new Map(group.members.map(id=>[String(id),0]));
  for(const expense of group.expenses||[]){for(const split of expense.splits||[]){const id=String(split.member);net.set(id,(net.get(id)||0)-Number(split.amount||0));}const payer=String(expense.paidBy);net.set(payer,(net.get(payer)||0)+Number(expense.amount||0));}
  const settlements=await Settlement.find({group:group._id});for(const item of settlements){const from=String(item.from),to=String(item.to);net.set(from,(net.get(from)||0)+Number(item.amount));net.set(to,(net.get(to)||0)-Number(item.amount));}
  const balance=Math.round((net.get(memberId)||0)*100)/100;
  if(Math.abs(balance)>.01)return res.status(409).json({message:`Your group balance is not settled yet (₹${Math.abs(balance).toFixed(2)} ${balance>0?'is owed to you':'you still owe'}). Record the payment/settlement before leaving.`});
  group.members=group.members.filter(id=>String(id)!==memberId);
  if(group.members.length===0){await Settlement.deleteMany({group:group._id});await ExpenseGroup.deleteOne({_id:group._id});return res.json({message:'You were the last member. The empty group and its history have been deleted.',deleted:true});}
  await group.save();return res.json({message:'You left the group. Its records remain for the remaining members.',deleted:false});
 }catch(error){next(error);}
}
