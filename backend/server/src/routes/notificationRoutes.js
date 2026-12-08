import {Router} from "express";
import {requireAuth} from "../middleware/auth.js";
import {list,markRead,markAllRead} from "../controllers/notificationController.js";
const r=Router();r.use(requireAuth);r.get("/",list);r.patch("/read-all",markAllRead);r.patch("/:id/read",markRead);export default r;