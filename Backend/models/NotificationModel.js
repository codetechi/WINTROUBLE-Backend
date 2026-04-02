const { getDB } = require('../database/mongoConnection');

const COLLECTION = 'notifications';

const NotificationModel = {
  /**
   * Insert a new notification.
   */
  async create({ type = 'info', message }) {
    const db  = getDB();
    const doc = {
      type,
      message,
      time: new Date(),
      read: false,
    };
    const result = await db.collection(COLLECTION).insertOne(doc);
    return { ...doc, _id: result.insertedId };
  },

  /**
   * Return the most recent N notifications (default 20).
   */
  async findRecent(limit = 20) {
    const db = getDB();
    return db
      .collection(COLLECTION)
      .find({})
      .sort({ time: -1 })
      .limit(limit)
      .toArray();
  },

  /**
   * Count unread notifications.
   */
  async countUnread() {
    const db = getDB();
    return db.collection(COLLECTION).countDocuments({ read: false });
  },

  /**
   * Mark all notifications as read.
   */
  async markAllRead() {
    const db = getDB();
    return db.collection(COLLECTION).updateMany({}, { $set: { read: true } });
  },
};

module.exports = NotificationModel;