const express                  = require('express');
const router                   = express.Router();
const notificationController   = require('../controllers/notificationController');

// GET  /api/notifications           → return recent notifications
// Query: ?limit=20
router.get('/', notificationController.getNotifications);

// POST /api/notifications/read-all  → mark all as read
router.post('/read-all', notificationController.markAllRead);

module.exports = router;