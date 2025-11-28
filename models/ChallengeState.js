const mongoose = require('mongoose');

const challengeStateSchema = new mongoose.Schema({
  challengeActive: { type: Boolean, default: false },
  startDate: { type: Date },
  endDate: { type: Date },
  maxUsers: { type: Number, default: 15 },
  registeredCount: { type: Number, default: 0 },
  registrationOpen: { type: Boolean, default: true }
}, { timestamps: true });

// Static singleton method
challengeStateSchema.statics.getInstance = async function() {
  let state = await this.findOne();
  if (!state) state = await this.create({});
  return state;
};

const ChallengeState = mongoose.model('ChallengeState', challengeStateSchema);
module.exports = { ChallengeState };