import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requestCollaboration, myCollaborationRequests, updateCollaborationRequest } from "../controllers/collaborationController.js";
const r = Router();
r.use(requireAuth);
r.get("/mine", myCollaborationRequests);
r.post("/listings/:id/request", requestCollaboration);
r.patch("/:requestId", updateCollaborationRequest);
export default r;
