const express               = require('express');
const router                = express.Router();
const predictionController  = require('../controllers/predictionController');

// GET /api/predictions       → all system risk predictions
router.get('/', predictionController.getPredictions);

// GET /api/predictions/high  → only High risk predictions
router.get('/high', predictionController.getHighRisk);

module.exports = router;