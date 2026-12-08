
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import User from "../models/User.js";
import Verification from "../models/Verification.js";
import PasswordReset from "../models/PasswordReset.js";
import { sendVerification, sendPasswordReset } from "../services/emailService.js";
import { signToken } from "../utils/token.js";
import { safeUser } from "../utils/user.js";


const issueSession = (res, user) => { const token=signToken(user); res.cookie('ccampus_session',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:7*24*60*60*1000,path:'/'}); };

// Only official Chitkara college email addresses are allowed
const validEmail = (value) =>
  /^[a-zA-Z0-9._%+-]+@chitkara\.edu\.in$/i.test(value);


// ==================== SIGNUP ====================

export async function signup(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const course = String(req.body.department || req.body.course || '').trim().slice(0,120);
    const year = String(req.body.studyYear || req.body.year || '').trim().slice(0,40);
    const phone = String(req.body.phone || '').trim().slice(0,24);

    if (name.length < 2) {
      return res.status(400).json({
        message: "Enter your full name."
      });
    }

    if (!course || !year) return res.status(400).json({ message: 'Select your department and current year.' });

    if (!validEmail(email)) {
      return res.status(400).json({
        message: "Please use your official @chitkara.edu.in college email."
      });
    }

    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      return res.status(400).json({ message: "Password must be 8+ characters and include uppercase, lowercase, number and special character." });
    }

    if (await User.exists({ email })) {
      return res.status(409).json({
        message: "Account already exists. Please log in."
      });
    }

    const code = String(crypto.randomInt(100000, 1000000));

    const passwordHash = await bcrypt.hash(password, 12);
    const codeHash = await bcrypt.hash(code, 10);

    await Verification.deleteMany({ email });

    await Verification.create({
      email,
      name,
      course,
      year,
      phone,
      passwordHash,
      codeHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    await sendVerification(email, code);

    const result = {
      message: "Verification code sent. Enter the six-digit code."
    };

    // Development only: show OTP in backend terminal/response
    if (
      process.env.NODE_ENV !== "production" &&
      !(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
    ) {
      result.devCode = code;
    }

    return res.status(201).json(result);

  } catch (error) {
    next(error);
  }
}


// ==================== VERIFY EMAIL ====================

export async function verifyCode(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const code = String(req.body.code || "").trim();

    if (!validEmail(email) || !/^\d{6}$/.test(code)) {
      return res.status(400).json({
        message: "Enter a valid college email and six-digit code."
      });
    }

    const pending = await Verification.findOne({ email })
      .sort({ createdAt: -1 });

    if (!pending || pending.expiresAt < new Date()) {
      return res.status(400).json({
        message: "Code expired. Please sign up again."
      });
    }

    if (pending.attempts >= 5) return res.status(429).json({ message: "Too many incorrect attempts. Please sign up again." });
    if (!await bcrypt.compare(code, pending.codeHash)) {
      pending.attempts += 1; await pending.save();
      return res.status(400).json({ message: "Incorrect verification code." });
    }

    const user = await User.create({
      name: pending.name,
      course: pending.course || '',
      year: pending.year || '',
      phone: pending.phone || '',
      email,
      passwordHash: pending.passwordHash,
      emailVerified: true
    });

    await Verification.deleteMany({ email });

    issueSession(res,user);
    return res.json({
      user: safeUser(user),
      message: "Email verified. Welcome to C.Campus."
    });

  } catch (error) {
    next(error);
  }
}


// ==================== LOGIN ====================

export async function login(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!validEmail(email)) {
      return res.status(400).json({
        message: "Please use your official @chitkara.edu.in college email."
      });
    }

    const user = await User.findOne({ email })
      .select("+passwordHash");

    if (!user || !await bcrypt.compare(password, user.passwordHash)) {
      return res.status(401).json({
        message: "Incorrect email or password."
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        message: "Please verify your email first."
      });
    }

    issueSession(res,user);
    return res.json({
      user: safeUser(user)
    });

  } catch (error) {
    next(error);
  }
}


// ==================== GET CURRENT USER ====================

export const me = (req, res) => {
  res.json({
    user: safeUser(req.user)
  });
};


// ==================== UPDATE PROFILE ====================

export async function updateMe(req, res, next) {
  try {
    for (const key of [
      "name",
      "bio",
      "course",
      "year",
      "phone",
      "campus",
      "avatarUrl"
    ]) {
      if (req.body[key] !== undefined) {
        req.user[key] = String(req.body[key]).trim();
      }
    }

    if (
      req.body.settings?.theme &&
      ["dark", "light"].includes(req.body.settings.theme)
    ) {
      req.user.settings.theme = req.body.settings.theme;
    }

    if (typeof req.body.settings?.notifications === "boolean") {
      req.user.settings.notifications =
        req.body.settings.notifications;
    }

    await req.user.save();

    return res.json({
      user: safeUser(req.user),
      message: "Profile updated."
    });

  } catch (error) {
    next(error);
  }
}


export async function forgotPassword(req,res,next) {
  try { const email=String(req.body.email||'').trim().toLowerCase(); if(!validEmail(email)) return res.status(400).json({message:'Enter your official college email.'}); const user=await User.findOne({email}); if(!user) return res.json({message:'If the account exists, a reset code has been sent.'}); const code=String(crypto.randomInt(100000,1000000)); await PasswordReset.deleteMany({email}); await PasswordReset.create({email,codeHash:await bcrypt.hash(code,10),expiresAt:new Date(Date.now()+10*60*1000)}); await sendPasswordReset(email,code); const result={message:'If the account exists, a reset code has been sent.'}; if(process.env.NODE_ENV!=='production'&&!(process.env.SMTP_HOST&&process.env.SMTP_USER&&process.env.SMTP_PASS))result.devCode=code; res.json(result); } catch(e){next(e);} }
export async function resetPassword(req,res,next) {
  try { const email=String(req.body.email||'').trim().toLowerCase(),code=String(req.body.code||''),password=String(req.body.password||''); if(!validEmail(email)||!/^\d{6}$/.test(code)||password.length<8||!/[A-Z]/.test(password)||!/[a-z]/.test(password)||!/\d/.test(password)||!/[^A-Za-z0-9]/.test(password))return res.status(400).json({message:'Enter a valid email, six-digit code and a strong password (uppercase, lowercase, number and special character).'}); const reset=await PasswordReset.findOne({email}).sort({createdAt:-1}); if(!reset||reset.expiresAt<new Date())return res.status(400).json({message:'Reset code expired. Request a new one.'}); if(reset.attempts>=5)return res.status(429).json({message:'Too many attempts. Request a new code.'}); if(!await bcrypt.compare(code,reset.codeHash)){reset.attempts+=1;await reset.save();return res.status(400).json({message:'Incorrect reset code.'});} const user=await User.findOne({email}).select('+passwordHash'); if(!user)return res.status(400).json({message:'Invalid reset request.'}); user.passwordHash=await bcrypt.hash(password,12);await user.save();await PasswordReset.deleteMany({email});res.json({message:'Password updated. Please log in.'}); } catch(e){next(e);} }

export function logout(_req,res){res.clearCookie('ccampus_session',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/'});res.json({message:'Logged out.'});}
