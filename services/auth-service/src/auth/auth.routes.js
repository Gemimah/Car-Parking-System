const express = require('express');
const { body } = require('express-validator');
const { signup, verifyOtp, resendOtp, login, profile } = require('./auth.controller');
const { authenticate, validateRequest } = require('@parking/shared');

const router = express.Router();

router.post(
  '/signup',
  [
    body('firstName').trim().notEmpty().withMessage('First name is required'),
    body('lastName').trim().notEmpty().withMessage('Last name is required'),
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validateRequest,
  signup
);

router.post(
  '/verify-otp',
  [
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('otp')
      .trim()
      .isLength({ min: 6, max: 6 })
      .withMessage('OTP must be 6 digits')
      .matches(/^\d{6}$/)
      .withMessage('OTP must contain only numbers'),
  ],
  validateRequest,
  verifyOtp
);

router.post(
  '/resend-otp',
  [body('email').isEmail().withMessage('Valid email is required').normalizeEmail()],
  validateRequest,
  resendOtp
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validateRequest,
  login
);

router.get('/me', authenticate, profile);

module.exports = router;
