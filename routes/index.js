const express = require('express');
const router = express.Router();
const { ChallengeState } = require('../models/ChallengeState'); // Correct import
const DailyProgress = require('../models/DailyProgress');
const User = require('../models/User');


router.get('/', async (req, res) => {
  try {
    const challengeState = await ChallengeState.getInstance();
    const userCount = await User.countDocuments();
    
    res.render('index', {
      title: 'JKL Challenge - 20 Days to Growth',
      challengeState,
      userCount,
      spotsLeft: challengeState.maxUsers - userCount
    });
  } catch (error) {
    console.error('Home page error:', error);
    res.status(500).send('Server error');
  }
});

module.exports = router;