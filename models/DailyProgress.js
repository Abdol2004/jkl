const mongoose = require('mongoose');

const dailyProgressSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  day_number: {
    type: Number,
    required: true,
    min: 1,
    max: 20
  },
  tweets_count: { type: Number, default: 0 },
  replies_count: { type: Number, default: 0 },
  quests_count: { type: Number, default: 0 },
  community_tasks_count: { type: Number, default: 0 },
  followers_count: { type: Number, default: 0 },
  points_earned: { type: Number, default: 0 },
  tweet_links: [{ type: String }],
  submitted_at: { type: Date, default: Date.now }
}, { timestamps: true });

const DailyProgress = mongoose.model('DailyProgress', dailyProgressSchema);
module.exports = DailyProgress;
