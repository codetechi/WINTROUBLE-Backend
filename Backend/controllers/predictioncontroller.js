const PredictionModel = require('../models/PredictionModel');

/**
 * Add simulated live variance to prediction values so the dashboard
 * feels dynamic every time the panel is loaded.
 */
function addLiveVariance(prediction) {
  const variance = Math.floor(Math.random() * 7) - 3; // -3 to +3
  const liveProb = Math.max(0, Math.min(100, (prediction.probability || 50) + variance));

  return {
    ...prediction,
    probability:    liveProb,
    liveVariance:   variance,
    refreshedAt:    new Date().toISOString(),
  };
}

/**
 * GET /api/predictions
 *
 * Return all system risk predictions with live-simulated variance.
 */
async function getPredictions(req, res) {
  try {
    const predictions = await PredictionModel.findAll();

    if (!predictions || predictions.length === 0) {
      return res.status(404).json({
        success: false,
        error:   'No prediction data found. Ensure database is seeded.',
      });
    }

    const enriched = predictions.map((pred) => {
      const live = addLiveVariance(pred);
      return {
        id:          pred._id.toString(),
        component:   live.component,
        riskLevel:   live.riskLevel,
        probability: live.probability,
        unit:        live.unit        || '%',
        timeframe:   live.timeframe   || 'Current',
        trend:       live.trend       || '0',
        trendUp:     live.trendUp     ?? true,
        description: live.description || '',
        action:      live.action      || '',
        refreshedAt: live.refreshedAt,
      };
    });

    // Overall system risk score = average probability across all components
    const overallRisk = Math.round(
      enriched.reduce((sum, p) => sum + p.probability, 0) / enriched.length,
    );

    const highRiskCount = enriched.filter((p) => p.riskLevel === 'High').length;

    return res.status(200).json({
      success:       true,
      count:         enriched.length,
      overallRisk,
      highRiskCount,
      riskStatus:    overallRisk >= 70 ? 'ELEVATED' : overallRisk >= 45 ? 'MODERATE' : 'NORMAL',
      predictions:   enriched,
    });
  } catch (err) {
    console.error('❌  predictionController.getPredictions error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
}

/**
 * GET /api/predictions/high
 *
 * Return only high-risk predictions.
 */
async function getHighRisk(req, res) {
  try {
    const predictions = await PredictionModel.findHighRisk();
    return res.status(200).json({ success: true, count: predictions.length, predictions });
  } catch (err) {
    console.error('❌  predictionController.getHighRisk error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = { getPredictions, getHighRisk };