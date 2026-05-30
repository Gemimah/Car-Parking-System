const nodemailer = require("nodemailer");

function createTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

async function sendOtpEmail(email, otpCode) {
  const transporter = createTransporter();

  if (!transporter) {
    console.log(`OTP for ${email}: ${otpCode}`);
    return;
  }

  await transporter.sendMail({
    from: `"Smart Parking" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify your Smart Parking account",
    text: `Your Smart Parking verification code is ${otpCode}. It expires in 5 minutes.`,
  });
}

module.exports = { sendOtpEmail };
