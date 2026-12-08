export function notFound(_req, res) { res.status(404).json({ message: "API endpoint not found." }); }
export function errorHandler(err, _req, res, _next) {
  console.error(err);
  if (err.name === "ValidationError") return res.status(400).json({ message: "Validation failed.", details: err.message });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid ID." });
  if (err.code === 11000) return res.status(409).json({ message: "This record already exists." });
  if (err.code === "LIMIT_FILE_SIZE") return res.status(413).json({ message: "File is too large." });
  if (err.code === "LIMIT_UNEXPECTED_FILE" || /Only matching JPG|PNG|WEBP|PDF/i.test(err.message || "")) return res.status(400).json({ message: err.message || "Invalid upload field." });
  res.status(err.status || 500).json({ message: process.env.NODE_ENV === "production" ? "Something went wrong." : err.message });
}