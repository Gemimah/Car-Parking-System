const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('@parking/database');
const { sendOtpEmail } = require('../utils/email');

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function createToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

function getOtpResponseMessage(emailStatus, isExistingUser = false) {
  if (emailStatus.delivered) {
    return isExistingUser
      ? 'Account is not verified. A new OTP has been sent to your email.'
      : 'User registered. Verify OTP before login.';
  }

  return isExistingUser
    ? 'Account is not verified. Email delivery failed, so use the OTP printed in the auth-service console.'
    : 'User registered. Email delivery failed, so use the OTP printed in the auth-service console.';
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function normalizeOtp(otp) {
  return String(otp).trim().replace(/\D/g, '');
}

async function signup(req, res, next) {
  try {
    const { firstName, lastName, password } = req.body;
    const email = normalizeEmail(req.body.email);
    const existingUser = await prisma.user.findUnique({ where: { email } });

    if (existingUser?.verified) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const otpCode = generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    const hashedPassword = await bcrypt.hash(password, 10);

    const userSelect = {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      verified: true,
    };

    const user = existingUser
      ? await prisma.user.update({
          where: { email },
          data: { firstName, lastName, password: hashedPassword, otpCode, otpExpiry },
          select: userSelect,
        })
      : await prisma.user.create({
          data: {
            firstName,
            lastName,
            email,
            password: hashedPassword,
            role: 'ATTENDANT',
            otpCode,
            otpExpiry,
          },
          select: userSelect,
        });

    const emailStatus = await sendOtpEmail(email, otpCode);

    return res.status(existingUser ? 200 : 201).json({
      message: getOtpResponseMessage(emailStatus, Boolean(existingUser)),
      user,
      emailDelivered: emailStatus.delivered,
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Email is already registered' });
    }
    return next(error);
  }
}

async function resendOtp(req, res, next) {
  try {
    const email = normalizeEmail(req.body.email);
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: 'No account found for this email' });
    }

    if (user.verified) {
      return res.status(400).json({ message: 'This account is already verified' });
    }

    const otpCode = generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.user.update({
      where: { email },
      data: { otpCode, otpExpiry },
    });

    const emailStatus = await sendOtpEmail(email, otpCode);

    return res.json({
      message: emailStatus.delivered
        ? 'A new OTP has been sent to your email.'
        : 'A new OTP was generated. Check the auth-service terminal if email delivery failed.',
      emailDelivered: emailStatus.delivered,
    });
  } catch (error) {
    return next(error);
  }
}

async function verifyOtp(req, res, next) {
  try {
    const email = normalizeEmail(req.body.email);
    const otp = normalizeOtp(req.body.otp);
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.otpCode || !user.otpExpiry) {
      return res.status(400).json({
        message: 'OTP verification request was not found. Sign up again or resend OTP.',
      });
    }

    if (user.otpCode !== otp) {
      return res.status(400).json({
        message: 'Invalid OTP code. Use the latest code (signup again generates a new OTP).',
      });
    }

    if (user.otpExpiry < new Date()) {
      return res.status(400).json({ message: 'OTP code has expired' });
    }

    await prisma.user.update({
      where: { email },
      data: { verified: true, otpCode: null, otpExpiry: null },
    });

    return res.json({ message: 'Account verified successfully' });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.verified) {
      return res.status(403).json({ message: 'Verify your OTP before logging in' });
    }

    const token = createToken(user);

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function profile(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        verified: true,
      },
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid authentication token' });
    }

    return res.json({ user });
  } catch (error) {
    return next(error);
  }
}

module.exports = { signup, verifyOtp, resendOtp, login, profile };
