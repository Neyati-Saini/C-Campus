import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { listChats, getChat, sendMessage } from "../controllers/chatController.js";
const r=Router();r.use(requireAuth);r.get("/",listChats);r.get("/:id",getChat);r.post("/:id/messages",sendMessage);export default r;
