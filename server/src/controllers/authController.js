import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import User from "../models/User.js";
import Verification from "../models/Verification.js";
import { logOtp } from "../services/emailService.js";
import { signToken } from "../utils/token.js";
import { safeUser } from "../utils/user.js";

const validEmail = (value) => /^[a-zA-Z0-9._%+-]+@chitkara\.edu\.in$/i.test(value);
const expiry = () => new Date(Date.now() + 10 * 60 * 1000);
async function issueOtp({ email, name, passwordHash, purpose }) {
  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = await bcrypt.hash(code, 10);
  await Verification.deleteMany({ email, purpose });
  await Verification.create({ email, name, passwordHash, codeHash, purpose, attempts: 0, expiresAt: expiry() });
  logOtp({ email, code, purpose });
}
async function consumeOtp({ email, code, purpose }) {
  const pending = await Verification.findOne({ email, purpose }).sort({ createdAt: -1 });
  if (!pending || pending.expiresAt <= new Date()) {
    if (pending) await Verification.deleteMany({ email, purpose });
    return { error: "Code expired. Request a new code." };
  }
  if (pending.attempts >= 5) {
    await Verification.deleteMany({ email, purpose });
    return { status: 429, error: "Too many incorrect attempts. Request a new code." };
  }
  if (!await bcrypt.compare(code, pending.codeHash)) {
    pending.attempts += 1;
    await pending.save();
    return { error: "Incorrect code." };
  }
  return { pending };
}

export async function signup(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (name.length < 2) return res.status(400).json({ message: "Enter your full name." });
    if (!validEmail(email)) return res.status(400).json({ message: "Please use your official @chitkara.edu.in college email." });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });

    const existing = await User.findOne({ email }).select("+passwordHash");
    if (existing?.emailVerified) return res.status(409).json({ message: "Account already exists. Please log in." });
    const passwordHash = existing?.passwordHash || await bcrypt.hash(password, 12);
    if (existing) {
      // Preserve the existing account's password; signup retries must not silently change it.
      await issueOtp({ email, name: existing.name, passwordHash, purpose: "signup" });
    } else {
      await issueOtp({ email, name, passwordHash, purpose: "signup" });
    }
    return res.status(201).json({ message: "A verification code was generated. Check the backend terminal." });
  } catch (error) { next(error); }
}

export async function resendVerification(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!validEmail(email)) return res.status(400).json({ message: "Enter a valid @chitkara.edu.in email." });
    const user = await User.findOne({ email }).select("+passwordHash");
    if (user?.emailVerified) return res.status(409).json({ message: "This account is already verified. Please log in." });
    const pending = await Verification.findOne({ email, purpose: "signup" }).sort({ createdAt: -1 });
    if (user) {
      await issueOtp({ email, name: user.name, passwordHash: user.passwordHash, purpose: "signup" });
    } else if (pending) {
      await issueOtp({ email, name: pending.name, passwordHash: pending.passwordHash, purpose: "signup" });
    } else {
      return res.status(404).json({ message: "No pending signup found. Please sign up first." });
    }
    return res.json({ message: "A new verification code was generated. Check the backend terminal." });
  } catch (error) { next(error); }
}

export async function verifyCode(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const code = String(req.body.code || "").trim();
    if (!validEmail(email) || !/^\d{6}$/.test(code)) return res.status(400).json({ message: "Enter a valid college email and six-digit code." });
    const result = await consumeOtp({ email, code, purpose: "signup" });
    if (result.error) return res.status(result.status || 400).json({ message: result.error });
    const pending = result.pending;
    let user = await User.findOne({ email }).select("+passwordHash");
    if (user) {
      user.emailVerified = true;
      user.name = user.name || pending.name;
      await user.save();
    } else {
      user = await User.create({ name: pending.name, email, passwordHash: pending.passwordHash, emailVerified: true });
    }
    await Verification.deleteMany({ email, purpose: "signup" });
    return res.json({ token: signToken(user), user: safeUser(user), message: "Account verified. Welcome to C.Campus." });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!validEmail(email) && user?.role !== "admin") return res.status(400).json({ message: "Please use your official @chitkara.edu.in college email." });
    if (!user || !await bcrypt.compare(password, user.passwordHash)) return res.status(401).json({ message: "Incorrect email or password." });
    if (user.isActive === false) return res.status(403).json({ message: "This account has been disabled. Contact the C.Campus administrator." });
    if (!user.emailVerified) return res.status(403).json({ message: "Please verify your email first. Use Resend verification code." });
    return res.json({ token: signToken(user), user: safeUser(user) });
  } catch (error) { next(error); }
}

export const me = (req, res) => res.json({ user: safeUser(req.user) });

export async function updateMe(req, res, next) {
  try {
    for (const key of ["name", "bio", "course", "year", "campus", "avatarUrl"]) {
      if (req.body[key] !== undefined) req.user[key] = String(req.body[key]).trim();
    }
    if (req.body.settings?.theme && ["dark", "light"].includes(req.body.settings.theme)) req.user.settings.theme = req.body.settings.theme;
    if (typeof req.body.settings?.notifications === "boolean") req.user.settings.notifications = req.body.settings.notifications;
    await req.user.save();
    return res.json({ user: safeUser(req.user), message: "Profile updated." });
  } catch (error) { next(error); }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!validEmail(email)) return res.status(400).json({ message: "Use your official @chitkara.edu.in email." });
    const user = await User.findOne({ email }).select("+passwordHash");
    // Keep response generic so the endpoint does not reveal whether an account exists.
    if (user) await issueOtp({ email, name: user.name, passwordHash: user.passwordHash, purpose: "reset" });
    return res.json({ message: "If the account exists, a reset code has been generated. Check the backend terminal." });
  } catch (error) { next(error); }
}

export async function resetPassword(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const code = String(req.body.code || "").trim();
    const password = String(req.body.password || "");
    if (!validEmail(email) || !/^\d{6}$/.test(code) || password.length < 8) return res.status(400).json({ message: "Enter a valid email, six-digit code and password of at least 8 characters." });
    const result = await consumeOtp({ email, code, purpose: "reset" });
    if (result.error) return res.status(result.status || 400).json({ message: result.error });
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) return res.status(400).json({ message: "Account not found." });
    user.passwordHash = await bcrypt.hash(password, 12);
    await user.save();
    await Verification.deleteMany({ email, purpose: "reset" });
    return res.json({ message: "Password reset successfully. Please log in." });
  } catch (error) { next(error); }
}
