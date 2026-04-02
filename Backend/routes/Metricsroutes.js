'use strict';

var express           = require('express');
var router            = express.Router();
var metricsController = require('../controllers/metricsController');

// GET /api/metrics          → full real-time system metrics
router.get('/', metricsController.getMetrics);

// GET /api/metrics/snapshot → lightweight CPU+MEM+DISK snapshot for polling
router.get('/snapshot', metricsController.getSnapshot);

module.exports = router;