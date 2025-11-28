const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { ChallengeState } = require('../models/ChallengeState'); // Correct import
const DailyProgress = require('../models/DailyProgress');
router.get('/', async (req, res) => {
  try {
    const users = await User.find()
      .sort({ points: -1, current_followers: -1 })
      .select('-secret_key_hashed');
    
    const challengeState = await ChallengeState.getInstance();
    
    // Add rank to each user
    const leaderboard = users.map((user, index) => ({
      ...user.toObject(),
      rank: index + 1,
      followers_gained: user.current_followers - user.initial_followers
    }));
    
    // Find current user's position if logged in
    let currentUserRank = null;
    if (req.session.user) {
      currentUserRank = leaderboard.findIndex(u => u._id.toString() === req.session.user.id) + 1;
    }
    
    res.render('leaderboard/index', {
      title: 'Leaderboard - JKL Challenge',
      leaderboard,
      currentUserRank,
      challengeState
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).send('Server error');
  }
});

module.exports = router;