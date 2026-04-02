const express        = require('express');
const router         = express.Router();
const scanController = require('../controllers/scanController');

// GET /api/scan          → run a system scan, return detected issue + commands
router.get('/', scanController.runScan);

// GET /api/scan/issues   → return all seeded issues (for Diagnosis panel)
router.get('/issues', scanController.getAllIssues);

module.exports = router;