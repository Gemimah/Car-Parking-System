const express = require('express');
const { param } = require('express-validator');
const { getParkingInternal, reserveSpace, releaseSpace } = require('./internal.controller');
const { authenticateService, validateRequest } = require('@parking/shared');

const router = express.Router();

router.use(authenticateService);

router.get(
  '/parking/:id',
  param('id').isInt().withMessage('Valid parking id is required'),
  validateRequest,
  getParkingInternal
);

router.post(
  '/parking/:id/reserve',
  param('id').isInt().withMessage('Valid parking id is required'),
  validateRequest,
  reserveSpace
);

router.post(
  '/parking/:id/release',
  param('id').isInt().withMessage('Valid parking id is required'),
  validateRequest,
  releaseSpace
);

module.exports = router;
