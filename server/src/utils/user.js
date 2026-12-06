export function safeUser(user) {
  return {
    id: user._id.toString(), name: user.name, email: user.email, role: user.role || "student", isActive: user.isActive !== false,
    bio: user.bio || "", course: user.course || "", year: user.year || "",
    campus: user.campus || "", avatarUrl: user.avatarUrl || "",
    emailVerified: Boolean(user.emailVerified),
    settings: user.settings || { theme: "dark", notifications: true }
  };
}