import {Router} from "express";
import {signup,verifyCode,login,me,updateMe,forgotPassword,resetPassword,logout} from "../controllers/authController.js";
import {requireAuth} from "../middleware/auth.js";
const r=Router();r.post("/signup",signup);r.post("/verify-code",verifyCode);r.post("/login",login);r.post("/forgot-password",forgotPassword);r.post("/reset-password",resetPassword);r.post("/logout",logout);r.get("/me",requireAuth,me);r.patch("/me",requireAuth,updateMe);export default r;