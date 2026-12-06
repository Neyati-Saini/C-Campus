import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { createReport } from "../controllers/reportController.js";
const r = Router();
r.post("/listings/:id", requireAuth, createReport);
export default r;
