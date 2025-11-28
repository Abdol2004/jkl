const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { ChallengeState } = require('../models/ChallengeState'); // Correct import
const DailyProgress = require('../models/DailyProgress');
const { getCurrentDayNumber } = require('../utils/planGenerator');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/day/:dayNumber', async (req, res) => {
  try {
    const dayNumber = parseInt(req.params.dayNumber);
    
    if (dayNumber < 1 || dayNumber > 20) {
      return res.status(400).send('Invalid day number');
    }
    
    const user = await User.findById(req.session.user.id);
    const challengeState = await ChallengeState.getInstance();
    const currentDay = getCurrentDayNumber(challengeState.startDate);
    
    const dayPlan = user.plan[`day${dayNumber}`];
    
    if (!dayPlan) {
      return res.status(404).send('Day not found');
    }
    
    res.render('tasks/day', {
      title: `Day ${dayNumber} Tasks - JKL Challenge`,
      user,
      dayNumber,
      currentDay,
      dayPlan,
      challengeState
    });
  } catch (error) {
    console.error('Tasks day error:', error);
    res.status(500).send('Server error');
  }
});

module.exports = router;