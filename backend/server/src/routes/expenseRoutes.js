import {Router} from "express";
import {requireAuth} from "../middleware/auth.js";
import {groups,createGroup,addExpense,balances,createSettlement,leaveGroup} from "../controllers/expenseController.js";
const r=Router();r.use(requireAuth);r.get("/",groups);r.post("/",createGroup);r.post("/:id/expenses",addExpense);r.get("/:id/balances",balances);r.post("/:id/settlements",createSettlement);r.delete("/:id/leave",leaveGroup);export default r;