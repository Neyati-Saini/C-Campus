export function safeUser(user) {
  return {
    id: user._id.toString(), name: user.name, email: user.email,
    bio: user.bio || "", course: user.course || "", year: user.year || "", phone: user.phone || "",
    campus: user.campus || "", avatarUrl: user.avatarUrl || "",
    emailVerified: Boolean(user.emailVerified),
    isAdmin: (process.env.ADMIN_EMAILS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean).includes(String(user.email||'').toLowerCase()),
    settings: user.settings || { theme: "dark", notifications: true }
  };
}