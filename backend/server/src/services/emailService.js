import nodemailer from "nodemailer";
export async function sendVerification(email, code) {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, MAIL_FROM, NODE_ENV } = process.env;
  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST, port: Number(SMTP_PORT || 587),
      secure: String(SMTP_SECURE).toLowerCase() === "true",
      auth: { user: SMTP_USER, pass: SMTP_PASS }
    });
    await transporter.sendMail({
      from: MAIL_FROM || SMTP_USER, to: email,
      subject: "Your C.Campus verification code",
      text: `Your C.Campus code is ${code}. It expires in 10 minutes.`,
      html: `<h2>Your C.Campus verification code: ${code}</h2><p>It expires in 10 minutes.</p>`
    });
    return;
  }
  if (NODE_ENV !== "production") {
    console.log(`[DEV ONLY] Verification code for ${email}: ${code}`);
    return;
  }
  throw new Error("SMTP is not configured.");
}export async function sendPasswordReset(email, code) {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, MAIL_FROM, NODE_ENV } = process.env;
  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    const transporter = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT || 587), secure: String(SMTP_SECURE).toLowerCase() === 'true', auth: { user: SMTP_USER, pass: SMTP_PASS } });
    await transporter.sendMail({ from: MAIL_FROM || SMTP_USER, to: email, subject: 'Reset your C.Campus password', text: `Your password reset code is ${code}. It expires in 10 minutes.` }); return;
  }
  if (NODE_ENV !== 'production') { console.log(`[DEV ONLY] Password reset code for ${email}: ${code}`); return; }
  throw new Error('SMTP is not configured.');
}
