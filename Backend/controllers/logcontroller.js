const LogModel = require('../models/LogModel');

/**
 * GET /api/logs
 *
 * Return recent scan log entries.
 * Query param: ?limit=10 (default 10, max 100)
 */
async function getLogs(req, res) {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const logs  = await LogModel.findRecent(limit);

    // Shape entries for the frontend LogsPanel table
    const formatted = logs.map((log) => ({
      id:        log._id.toString(),
      time:      log.timestamp
        ? new Date(log.timestamp).toLocaleString('en-US', { hour12: false })
        : '—',
      issue:     log.issueDetected || '—',
      reason:    log.category      || '—',
      severity:  log.severity      || 'Medium',
      status:    log.status        || 'Detected',
      commands:  log.commands      || [],
    }));

    // Aggregate summary counts
    const total  = await LogModel.count();
    const highs  = await LogModel.countBySeverity('High');
    const mediums = await LogModel.countBySeverity('Medium');
    const lows   = await LogModel.countBySeverity('Low');

    return res.status(200).json({
      success: true,
      count:   formatted.length,
      summary: { total, high: highs, medium: mediums, low: lows },
      logs:    formatted,
    });
  } catch (err) {
    console.error('❌  logController.getLogs error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = { getLogs };