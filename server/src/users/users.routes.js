const express = require('express');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { getUsers } = require('./users.controller');

const router = express.Router();

router.get('/', authenticate, authorize('ADMIN'), getUsers);

module.exports = router;
