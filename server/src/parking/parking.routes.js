const express = require('express');
const { body, param } = require('express-validator');
const {
  createParking,
  getParkings,
  getParkingById,
  updateParking,
  deleteParking,
} = require('./parking.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validate.middleware');

const router = express.Router();

const parkingValidators = [
  body('code').trim().notEmpty().withMessage('Parking code is required'),
  body('parkingName').trim().notEmpty().withMessage('Parking name is required'),
  body('availableSpaces').isInt({ min: 0 }).withMessage('Available spaces cannot be negative'),
  body('totalSpaces').isInt({ min: 1 }).withMessage('Total spaces must be at least 1'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('feePerHour').isFloat({ min: 0 }).withMessage('Fee per hour cannot be negative'),
];

const parkingUpdateValidators = [
  body('code').optional().trim().notEmpty().withMessage('Parking code cannot be empty'),
  body('parkingName').optional().trim().notEmpty().withMessage('Parking name cannot be empty'),
  body('availableSpaces').optional().isInt({ min: 0 }).withMessage('Available spaces cannot be negative'),
  body('totalSpaces').optional().isInt({ min: 1 }).withMessage('Total spaces must be at least 1'),
  body('location').optional().trim().notEmpty().withMessage('Location cannot be empty'),
  body('feePerHour').optional().isFloat({ min: 0 }).withMessage('Fee per hour cannot be negative'),
];

router.use(authenticate);

router
  .route('/')
  .get(getParkings)
  .post(authorize('ADMIN'), parkingValidators, validateRequest, createParking);

router
  .route('/:id')
  .get(param('id').isInt().withMessage('Valid parking id is required'), validateRequest, getParkingById)
  .put(
    authorize('ADMIN'),
    param('id').isInt().withMessage('Valid parking id is required'),
    parkingUpdateValidators,
    validateRequest,
    updateParking
  )
  .delete(
    authorize('ADMIN'),
    param('id').isInt().withMessage('Valid parking id is required'),
    validateRequest,
    deleteParking
  );

module.exports = router;
