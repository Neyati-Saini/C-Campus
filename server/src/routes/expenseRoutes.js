import {Router} from "express";
import {requireAuth} from "../middleware/auth.js";
import {groups,createGroup,addExpense,addMember,settleBalance,leaveGroup} from "../controllers/expenseController.js";
const r=Router();r.use(requireAuth);r.get("/",groups);r.post("/",createGroup);r.post("/:id/members",addMember);r.post("/:id/leave",leaveGroup);r.post("/:id/expenses",addExpense);r.post("/:id/settlements",settleBalance);export default r;
