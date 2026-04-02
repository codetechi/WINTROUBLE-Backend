const NotificationModel = require('../models/NotificationModel');

/**
 * GET /api/notifications
 *
 * Return recent system notifications.
 * Query param: ?limit=20
 */
async function getNotifications(req, res) {
  try {
    const limit         = Math.min(parseInt(req.query.limit) || 20, 100);
    const notifications = await NotificationModel.findRecent(limit);
    const unreadCount   = await NotificationModel.countUnread();

    const formatted = notifications.map((n) => ({
      id:      n._id.toString(),
      type:    n.type    || 'info',
      message: n.message || '',
      time:    n.time
        ? formatRelativeTime(new Date(n.time))
        : '—',
      rawTime: n.time,
      read:    n.read    ?? false,
    }));

    return res.status(200).json({
      success:     true,
      count:       formatted.length,
      unreadCount,
      notifications: formatted,
    });
  } catch (err) {
    console.error('❌  notificationController.getNotifications error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
}

/**
 * POST /api/notifications/read-all
 *
 * Mark all notifications as read.
 */
async function markAllRead(req, res) {
  try {
    await NotificationModel.markAllRead();
    return res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    console.error('❌  notificationController.markAllRead error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
}

// ─── Utility ─────────────────────────────────────────────────────────────────

function formatRelativeTime(date) {
  const diffMs  = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60)  return 'Just now';
  if (diffSec < 3600) {
    const m = Math.floor(diffSec / 60);
    return `${m} min${m !== 1 ? 's' : ''} ago`;
  }
  if (diffSec < 86400) {
    const h = Math.floor(diffSec / 3600);
    return `${h} hr${h !== 1 ? 's' : ''} ago`;
  }
  const d = Math.floor(diffSec / 86400);
  return `${d} day${d !== 1 ? 's' : ''} ago`;
}

module.exports = { getNotifications, markAllRead };