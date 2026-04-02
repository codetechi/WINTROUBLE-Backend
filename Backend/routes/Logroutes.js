const express       = require('express');
const router        = express.Router();
const logController = require('../controllers/logController');

// GET /api/logs          → return recent scan logs
// Query: ?limit=10
router.get('/', logController.getLogs);

module.exports = router;