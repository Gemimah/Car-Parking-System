const nodemailer = require('nodemailer');

function createTransporter() {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.replace(/\s/g, '');

  if (!emailUser || !emailPass) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
}

async function sendOtpEmail(email, otpCode) {
  const transporter = createTransporter();

  if (!transporter) {
    console.warn('Email not configured. Set EMAIL_USER and EMAIL_PASS in services/auth-service/.env');
    console.log(`OTP for ${email}: ${otpCode}`);
    return { delivered: false, reason: 'EMAIL_NOT_CONFIGURED' };
  }

  try {
    await transporter.sendMail({
      from: `"Smart Parking" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verify your Smart Parking account',
      text: `Your Smart Parking verification code is ${otpCode}. It expires in 5 minutes.`,
    });
    return { delivered: true };
  } catch (error) {
    console.error(`Failed to send OTP email to ${email}: ${error.message}`);
    console.log(`OTP for ${email}: ${otpCode}`);
    return { delivered: false, reason: 'EMAIL_DELIVERY_FAILED' };
  }
}

module.exports = { sendOtpEmail };
