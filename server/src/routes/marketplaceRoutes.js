import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { createInquiry, myInquiries, reviewInquiry } from "../controllers/marketplaceController.js";
const r = Router();
r.use(requireAuth);
r.get("/mine", myInquiries);
r.post("/listings/:id", createInquiry);
r.patch("/:id", reviewInquiry);
export default r;
