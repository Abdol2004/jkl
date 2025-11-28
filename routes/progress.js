const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { ChallengeState } = require('../models/ChallengeState'); // Correct import
const DailyProgress = require('../models/DailyProgress');
const { getCurrentDayNumber } = require('../utils/planGenerator');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const challengeState = await ChallengeState.getInstance();
    const currentDay = getCurrentDayNumber(challengeState.startDate);
    
    const allProgress = await DailyProgress.find({ user_id: user._id })
      .sort({ day_number: 1 });
    
    // Prepare data for charts
    const progressData = {
      days: allProgress.map(p => p.day_number),
      followers: allProgress.map(p => p.followers_count),
      points: allProgress.map(p => p.points_earned),
      tweets: allProgress.map(p => p.tweets_count),
      replies: allProgress.map(p => p.replies_count)
    };
    
    // Calculate stats
    const stats = {
      totalDaysCompleted: allProgress.length,
      totalPoints: user.points,
      averagePointsPerDay: allProgress.length > 0 ? Math.round(user.points / allProgress.length) : 0,
      followersGained: user.current_followers - user.initial_followers,
      currentStreak: user.streak
    };
    
    res.render('progress/index', {
      title: 'Progress - JKL Challenge',
      user,
      currentDay,
      allProgress,
      progressData: JSON.stringify(progressData),
      stats,
      challengeState
    });
  } catch (error) {
    console.error('Progress error:', error);
    res.status(500).send('Server error');
  }
});

router.get('/:userId', async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.userId);
    if (!targetUser) {
      return res.status(404).send('User not found');
    }
    
    const challengeState = await ChallengeState.getInstance();
    const currentDay = getCurrentDayNumber(challengeState.startDate);
    
    const allProgress = await DailyProgress.find({ user_id: targetUser._id })
      .sort({ day_number: 1 });
    
    const progressData = {
      days: allProgress.map(p => p.day_number),
      followers: allProgress.map(p => p.followers_count),
      points: allProgress.map(p => p.points_earned)
    };
    
    const stats = {
      totalDaysCompleted: allProgress.length,
      totalPoints: targetUser.points,
      averagePointsPerDay: allProgress.length > 0 ? Math.round(targetUser.points / allProgress.length) : 0,
      followersGained: targetUser.current_followers - targetUser.initial_followers,
      currentStreak: targetUser.streak
    };
    
    res.render('progress/user', {
      title: `${targetUser.name}'s Progress - JKL Challenge`,
      user: req.session.user ? await User.findById(req.session.user.id) : null,
      targetUser,
      currentDay,
      allProgress,
      progressData: JSON.stringify(progressData),
      stats,
      challengeState
    });
  } catch (error) {
    console.error('User progress error:', error);
    res.status(500).send('Server error');
  }
});

module.exports = router;