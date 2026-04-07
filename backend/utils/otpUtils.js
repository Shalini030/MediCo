// ─────────────────────────────────────────────────────────────
// utils/otpUtils.js
// Handles OTP generation and mock delivery (phone / email)
// Replace console.log blocks with real SMS/email service later
// ─────────────────────────────────────────────────────────────

const OTP_EXPIRY_MINUTES = 5;

// ─── Generate a secure 6-digit OTP ───────────────────────────
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// ─── Calculate expiry timestamp ──────────────────────────────
const getExpiryTime = () => {
  const expiry = new Date();
  expiry.setMinutes(expiry.getMinutes() + OTP_EXPIRY_MINUTES);
  return expiry;
};

// ─── Mock: Send OTP via Phone (SMS) ──────────────────────────
const sendOtpByPhone = (phone, otp) => {
  // TODO: Replace with Twilio / Fast2SMS / MSG91 integration
  console.log("─────────────────────────────────────");
  console.log("📱 [MOCK SMS] Sending OTP via Phone");
  console.log(`   To     : ${phone}`);
  console.log(`   OTP    : ${otp}`);
  console.log(`   Expires: ${OTP_EXPIRY_MINUTES} minutes`);
  console.log("─────────────────────────────────────");
};

// ─── Mock: Send OTP via Email ─────────────────────────────────
const sendOtpByEmail = (email, otp) => {
  // TODO: Replace with Nodemailer / SendGrid / AWS SES integration
  console.log("─────────────────────────────────────");
  console.log("📧 [MOCK EMAIL] Sending OTP via Email");
  console.log(`   To     : ${email}`);
  console.log(`   OTP    : ${otp}`);
  console.log(`   Expires: ${OTP_EXPIRY_MINUTES} minutes`);
  console.log("─────────────────────────────────────");
};

// ─── Dispatcher: Route to correct delivery method ─────────────
const dispatchOtp = ({ method, phone, email, otp }) => {
  if (method === "phone") {
    sendOtpByPhone(phone, otp);
  } else if (method === "email") {
    sendOtpByEmail(email, otp);
  }
};

module.exports = { generateOtp, getExpiryTime, dispatchOtp };
