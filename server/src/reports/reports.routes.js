const express = require('express');
const { query } = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validate.middleware');
const { outgoingReport, enteredReport } = require('./reports.controller');

const router = express.Router();

const dateRangeValidators = [
  query('startDate').optional().isISO8601().withMessage('Start date must be a valid date'),
  query('endDate').optional().isISO8601().withMessage('End date must be a valid date'),
];

router.use(authenticate, authorize('ADMIN'));

router.get('/outgoing', dateRangeValidators, validateRequest, outgoingReport);
router.get('/entered', dateRangeValidators, validateRequest, enteredReport);

module.exports = router;
