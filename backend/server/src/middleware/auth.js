import jwt from "jsonwebtoken";
import User from "../models/User.js";
export async function optionalAuth(req, _res, next) {
  try {
    const h = req.headers.authorization || "";
    const token = h.startsWith("Bearer ") ? h.slice(7) : req.cookies?.ccampus_session;
    if (token) {
      const p = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(p.sub);
    }
  } catch { /* public browsing remains available; protected handlers use requireAuth */ }
  next();
}
export async function requireAuth(req, res, next) {
  try {
    const h = req.headers.authorization || "";
    const token = h.startsWith("Bearer ") ? h.slice(7) : req.cookies?.ccampus_session;
    if (!token) return res.status(401).json({ message: "Please log in to continue." });
    const p = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(p.sub);
    if (!user) return res.status(401).json({ message: "Session is invalid. Please log in again." });
    req.user = user;
    next();
  } catch { return res.status(401).json({ message: "Session is invalid or expired. Please log in again." }); }
}