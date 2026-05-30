const express = require('express');
const { param } = require('express-validator');
const { getUsers, getUserById } = require('./users.controller');
const { authenticate, authorize, authenticateService, validateRequest } = require('@parking/shared');

const router = express.Router();

router.get('/', authenticate, authorize('ADMIN'), getUsers);

router.get(
  '/:id',
  authenticateService,
  param('id').isInt().withMessage('Valid user id is required'),
  validateRequest,
  getUserById
);

module.exports = router;
