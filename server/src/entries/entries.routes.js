const express = require('express');
const { body, param, query } = require('express-validator');
const { authenticate } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validate.middleware');
const { registerEntry, registerExit, getEntries } = require('./entries.controller');

const router = express.Router();

router.use(authenticate);

router.get(
  '/',
  [
    query('status').optional().isIn(['IN', 'OUT']).withMessage('Status must be IN or OUT'),
    query('parkingId').optional().isInt().withMessage('Parking id must be valid'),
  ],
  validateRequest,
  getEntries
);

router.post(
  '/in',
  [
    body('plateNumber').trim().notEmpty().withMessage('Plate number is required'),
    body('parkingId').isInt().withMessage('Valid parking id is required'),
    body('userId').optional().isInt().withMessage('Valid user id is required'),
  ],
  validateRequest,
  registerEntry
);

router.put(
  '/out/:id',
  [param('id').isInt().withMessage('Valid entry id is required')],
  validateRequest,
  registerExit
);

module.exports = router;
