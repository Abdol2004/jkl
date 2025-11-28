const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  x_username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  secret_key_hashed: {
    type: String,
    required: true
  },
  niche: {
    type: String,
    required: true,
    enum: ['web3', 'farming', 'shitposting', 'motivation', 'dev', 'designer', 'growth', 'general', 'defi', 'nft']
  },
  profile_pic_path: {
    type: String,
    default: '/images/default-avatar.png'
  },
  initial_followers: {
    type: Number,
    default: 0
  },
  current_followers: {
    type: Number,
    default: 0
  },
  points: {
    type: Number,
    default: 0
  },
  streak: {
    type: Number,
    default: 0
  },
  registered_at: {
    type: Date,
    default: Date.now
  },
  last_submission_at: {
    type: Date
  },
  slot_locked: {
    type: Boolean,
    default: true
  },
  plan: {
    type: Object,
    default: {}
  },
  admin_notes: {
    type: String
  },
  totals: {
    tweets: { type: Number, default: 0 },
    replies: { type: Number, default: 0 },
    quests: { type: Number, default: 0 },
    community_tasks: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Virtual for followers gained
userSchema.virtual('followers_gained').get(function() {
  return this.current_followers - this.initial_followers;
});

// Method to calculate rank
userSchema.methods.calculateRank = async function() {
  const User = this.constructor;
  const higherRanked = await User.countDocuments({
    $or: [
      { points: { $gt: this.points } },
      { 
        points: this.points, 
        current_followers: { $gt: this.current_followers } 
      }
    ]
  });
  return higherRanked + 1;
};

module.exports = mongoose.model('User', userSchema);