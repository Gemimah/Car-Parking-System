const express = require('express');
const { queryEntriesInternal } = require('../entries/entries.controller');
const { authenticateService } = require('@parking/shared');

const router = express.Router();

router.use(authenticateService);
router.get('/entries', queryEntriesInternal);

module.exports = router;
