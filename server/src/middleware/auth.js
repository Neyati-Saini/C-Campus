import jwt from "jsonwebtoken";
import User from "../models/User.js";
export async function optionalAuth(req, _res, next) {
  try {
    const h = req.headers.authorization || "";
    if (h.startsWith("Bearer ")) {
      const p = jwt.verify(h.slice(7), process.env.JWT_SECRET);
      req.user = await User.findById(p.sub);
    }
  } catch { /* public browsing remains available; protected handlers use requireAuth */ }
  next();
}
export async function requireAuth(req, res, next) {
  try {
    const h = req.headers.authorization || "";
    if (!h.startsWith("Bearer ")) return res.status(401).json({ message: "Please log in to continue." });
    const p = jwt.verify(h.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(p.sub);
    if (!user || user.isActive === false) return res.status(401).json({ message: "Session is invalid or this account is disabled. Please contact the administrator." });
    req.user = user;
    next();
  } catch { return res.status(401).json({ message: "Session is invalid or expired. Please log in again." }); }
}
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") return res.status(403).json({ message: "Administrator access is required." });
  next();
}
