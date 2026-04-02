const { getDB } = require('../database/mongoConnection');

const COLLECTION = 'system_predictions';

const PredictionModel = {
  /**
   * Return all prediction documents.
   */
  async findAll() {
    const db = getDB();
    return db.collection(COLLECTION).find({}).sort({ probability: -1 }).toArray();
  },

  /**
   * Return a single prediction by component name.
   */
  async findByComponent(component) {
    const db = getDB();
    return db.collection(COLLECTION).findOne({ component });
  },

  /**
   * Return predictions with riskLevel of "High".
   */
  async findHighRisk() {
    const db = getDB();
    return db
      .collection(COLLECTION)
      .find({ riskLevel: 'High' })
      .sort({ probability: -1 })
      .toArray();
  },

  /**
   * Upsert a prediction document by component.
   */
  async upsert(component, data) {
    const db = getDB();
    return db.collection(COLLECTION).findOneAndUpdate(
      { component },
      { $set: { ...data, updatedAt: new Date() } },
      { upsert: true, returnDocument: 'after' },
    );
  },
};

module.exports = PredictionModel;