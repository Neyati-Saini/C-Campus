// Development/project OTP delivery: codes are intentionally logged only by the backend.
// Never return OTP values from API handlers or expose them in frontend state.
export function logOtp({ email, code, purpose }) {
  console.log("\n========== C.CAMPUS OTP (BACKEND ONLY) ==========");
  console.log(`Purpose: ${purpose}`);
  console.log(`Account: ${email}`);
  console.log(`OTP: ${code}`);
  console.log("Expires in: 10 minutes");
  console.log("================================================\n");
}
