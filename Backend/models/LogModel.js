const { getDB } = require('../database/mongoConnection');

const COLLECTION = 'scan_logs';

const LogModel = {
  /**
   * Insert a new scan log entry.
   */
  async create({ issueDetected, severity, status, category, commands }) {
    const db  = getDB();
    const doc = {
      timestamp:     new Date(),
      issueDetected: issueDetected || 'Unknown',
      severity:      severity      || 'Medium',
      status:        status        || 'Detected',
      category:      category      || 'General',
      commands:      commands      || [],
    };
    const result = await db.collection(COLLECTION).insertOne(doc);
    return { ...doc, _id: result.insertedId };
  },

  /**
   * Return the most recent N log entries (default 10).
   */
  async findRecent(limit = 10) {
    const db = getDB();
    return db
      .collection(COLLECTION)
      .find({})
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();
  },

  /**
   * Return total count of scan logs.
   */
  async count() {
    const db = getDB();
    return db.collection(COLLECTION).countDocuments();
  },

  /**
   * Count logs matching a specific severity.
   */
  async countBySeverity(severity) {
    const db = getDB();
    return db.collection(COLLECTION).countDocuments({ severity });
  },
};

module.exports = LogModel;