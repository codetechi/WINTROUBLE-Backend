const { getDB } = require('../database/mongoConnection');

const COLLECTION = 'system_issues';

const IssueModel = {
  /**
   * Fetch all issues from the collection.
   */
  async findAll() {
    const db = getDB();
    return db.collection(COLLECTION).find({}).toArray();
  },

  /**
   * Fetch a single random issue using MongoDB aggregation $sample.
   */
  async findRandom() {
    const db = getDB();
    const results = await db
      .collection(COLLECTION)
      .aggregate([{ $sample: { size: 1 } }])
      .toArray();
    return results[0] || null;
  },

  /**
   * Find one issue by its code (e.g. "HIGH_CPU").
   */
  async findByCode(issueCode) {
    const db = getDB();
    return db.collection(COLLECTION).findOne({ issueCode });
  },

  /**
   * Find issues by category.
   */
  async findByCategory(category) {
    const db = getDB();
    return db.collection(COLLECTION).find({ category }).toArray();
  },
};

module.exports = IssueModel;