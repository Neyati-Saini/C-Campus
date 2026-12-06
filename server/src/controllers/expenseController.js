import ExpenseGroup from "../models/ExpenseGroup.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
const populateGroup = (id) => ExpenseGroup.findById(id).populate("members", "name email").populate("createdBy", "name").populate("expenses.paidBy", "name").populate("expenses.participants", "name email").populate("settlements.from", "name email").populate("settlements.to", "name email");
function withBalances(group) {
  const balances = new Map(group.members.map(m => [String(m._id), { user: m, net: 0 }]));
  for (const expense of group.expenses) {
    const participants = expense.participants || [];
    const share = participants.length ? Number(expense.amount) / participants.length : 0;
    const paid = String(expense.paidBy?._id || expense.paidBy);
    if (balances.has(paid)) balances.get(paid).net += Number(expense.amount);
    if (expense.splits?.length) { for (const split of expense.splits) { const id=String(split.user?._id||split.user); if(balances.has(id)) balances.get(id).net -= Number(split.amount); } }
    else { for (const person of participants) { const id = String(person._id || person); if (balances.has(id)) balances.get(id).net -= share; } }
  }
  for (const settlement of group.settlements || []) {
    const from = String(settlement.from?._id || settlement.from), to = String(settlement.to?._id || settlement.to);
    if (balances.has(from)) balances.get(from).net += Number(settlement.amount);
    if (balances.has(to)) balances.get(to).net -= Number(settlement.amount);
  }
  return [...balances.values()].map(x => ({ user: x.user, net: Math.round(x.net * 100) / 100 }));
}
export async function groups(req,res,next){try{const items=await ExpenseGroup.find({members:req.user._id}).sort({updatedAt:-1}).populate("members","name email").populate("createdBy","name").populate("expenses.paidBy","name").populate("expenses.participants","name email").populate("settlements.from","name email").populate("settlements.to","name email");res.json({items:items.map(item=>({ ...item.toObject(), balances:withBalances(item) }))});}catch(e){next(e);}}
export async function createGroup(req,res,next){try{const name=String(req.body.name||"").trim();if(name.length<2)return res.status(400).json({message:"Enter a group name."});const item=await ExpenseGroup.create({name:name.slice(0,120),createdBy:req.user._id,members:[req.user._id]});res.status(201).json({item});}catch(e){next(e);}}
export async function addMember(req,res,next){try{const group=await ExpenseGroup.findOne({_id:req.params.id,members:req.user._id});if(!group)return res.status(404).json({message:"Expense group not found."});const email=String(req.body.email||"").trim().toLowerCase();const user=await User.findOne({email,emailVerified:true});if(!user)return res.status(404).json({message:"No verified student found with that email."});if(group.members.some(x=>x.equals(user._id)))return res.status(409).json({message:"Student is already in this group."});group.members.push(user._id);await group.save();await Notification.create({user:user._id,title:"Added to an expense group",body:`You were added to ${group.name}.`,href:"/expenses"});res.json({item:await populateGroup(group._id)});}catch(e){next(e);}}
export async function addExpense(req,res,next){try{const group=await ExpenseGroup.findOne({_id:req.params.id,members:req.user._id});if(!group)return res.status(404).json({message:"Expense group not found."});const title=String(req.body.title||"").trim(),amount=Number(req.body.amount);if(title.length<2||!Number.isFinite(amount)||amount<=0)return res.status(400).json({message:"Enter an expense title and positive amount."});const paidBy=group.members.find(x=>x.equals(req.body.paidBy))||req.user._id;let participants=Array.isArray(req.body.participants)?req.body.participants.map(id=>group.members.find(x=>x.equals(id))).filter(Boolean):group.members;if(!participants.length)return res.status(400).json({message:"Select at least one participant."});let splits=[];if(Array.isArray(req.body.splits)&&req.body.splits.length){splits=req.body.splits.map(x=>({user:group.members.find(m=>m.equals(x.userId)),amount:Number(x.amount)}));if(splits.some(x=>!x.user||!Number.isFinite(x.amount)||x.amount<0)||Math.abs(splits.reduce((sum,x)=>sum+x.amount,0)-amount)>0.01)return res.status(400).json({message:"Custom split amounts must be valid group members and add up to the total expense."});splits=splits.filter(x=>x.amount>0);participants=splits.map(x=>x.user);}group.expenses.push({title:title.slice(0,160),amount,paidBy,participants,splits,note:String(req.body.note||"").slice(0,500)});await group.save();const item=await populateGroup(group._id);res.status(201).json({item,balances:withBalances(await ExpenseGroup.findById(group._id).populate("members","name email").populate("expenses.paidBy","name").populate("expenses.participants","name email"))});}catch(e){next(e);}}

export async function leaveGroup(req,res,next){
  try{
    const group=await ExpenseGroup.findOne({_id:req.params.id,members:req.user._id});
    if(!group)return res.status(404).json({message:"Expense group not found."});
    const populated=await ExpenseGroup.findById(group._id).populate("members","name email").populate("expenses.paidBy","name").populate("expenses.participants","name email").populate("expenses.splits.user","name email").populate("settlements.from","name email").populate("settlements.to","name email");
    const ownBalance=withBalances(populated).find(x=>String(x.user._id)===String(req.user._id))?.net??0;
    if(Math.abs(ownBalance)>0.01)return res.status(409).json({message:`You cannot leave this group while your balance is ₹${Math.abs(ownBalance).toFixed(2)} ${ownBalance<0?"due":"to receive"}. Settle it first.`});
    const remaining=group.members.filter(x=>!x.equals(req.user._id));
    if(!remaining.length){
      if(group.expenses.length||group.settlements.length)return res.status(409).json({message:"This is the last member and the group has financial history. Add another member or settle and archive the group before leaving."});
      await group.deleteOne();
      return res.json({message:"You left the group. The empty group was removed."});
    }
    group.members=remaining;
    if(group.createdBy.equals(req.user._id))group.createdBy=remaining[0];
    await group.save();
    await Notification.insertMany(remaining.map(user=>({user,title:"Expense group member left",body:`${req.user.name} left ${group.name}.`,href:"/expenses"})));
    res.json({message:"You left the expense group successfully."});
  }catch(e){next(e);}
}
export async function settleBalance(req,res,next){try{const group=await ExpenseGroup.findOne({_id:req.params.id,members:req.user._id});if(!group)return res.status(404).json({message:"Expense group not found."});const from=group.members.find(x=>x.equals(req.body.from)),to=group.members.find(x=>x.equals(req.body.to)),amount=Number(req.body.amount);if(!from||!to||from.equals(to)||!Number.isFinite(amount)||amount<=0)return res.status(400).json({message:"Choose two group members and a valid settlement amount."});const populated=await ExpenseGroup.findById(group._id).populate("members","name email").populate("expenses.paidBy","name").populate("expenses.participants","name email").populate("expenses.splits.user","name email").populate("settlements.from","name email").populate("settlements.to","name email");const current=withBalances(populated);const fromNet=current.find(x=>String(x.user._id)===String(from._id))?.net??0;const toNet=current.find(x=>String(x.user._id)===String(to._id))?.net??0;if(fromNet>=0||toNet<=0||amount>Math.min(Math.abs(fromNet),toNet)+0.01)return res.status(400).json({message:"Settlement must move money from a member who owes to a member who is owed, and cannot exceed the outstanding balance."});group.settlements.push({from,to,amount,note:String(req.body.note||"").slice(0,300)});await group.save();const item=await populateGroup(group._id);res.status(201).json({item,message:"Settlement recorded."});}catch(e){next(e);}}
