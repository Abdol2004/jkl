const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { ChallengeState } = require('../models/ChallengeState'); // Correct import
const DailyProgress = require('../models/DailyProgress');
const { getCurrentDayNumber, isChallengeExpired } = require('../utils/planGenerator');
const { authMiddleware } = require('../middleware/auth');

// Apply auth middleware to all dashboard routes
router.use(authMiddleware);

// GET Dashboard
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    if (!user) {
      return res.redirect('/auth/login');
    }
    
    const challengeState = await ChallengeState.getInstance();
    
    // Check if challenge is active
    if (!challengeState.challengeActive) {
      return res.render('dashboard/waiting', {
        title: 'Dashboard - Waiting',
        user,
        challengeState
      });
    }
    
    // Calculate current day
    const currentDay = getCurrentDayNumber(challengeState.startDate);
    const isExpired = isChallengeExpired(challengeState.startDate, 20);
    
    if (isExpired) {
      return res.render('dashboard/expired', {
        title: 'Challenge Completed',
        user,
        challengeState
      });
    }
    
    // Get today's tasks
    const todayPlan = user.plan[`day${currentDay}`];
    
    // Get today's progress if exists
    const todayProgress = await DailyProgress.findOne({
      user_id: user._id,
      day_number: currentDay
    });
    
    // FIX: Calculate how many SUBMISSIONS made today (not total tweets)
    // Each submission = 1, regardless of how many tweets in that submission
    const submissionsToday = todayProgress ? 1 : 0; // 0 if no submission, 1 if submitted
    const tweetsCountToday = todayProgress ? todayProgress.tweets_count : 0; // Actual tweets posted
    
    const canSubmit = submissionsToday < 1; // Can only submit once per day
    const needsMinimum = tweetsCountToday < 4; // Need minimum 4 tweets
    
    // Get last 7 days progress for mini chart
    const recentProgress = await DailyProgress.find({
      user_id: user._id,
      day_number: { $lte: currentDay, $gt: Math.max(0, currentDay - 7) }
    }).sort({ day_number: 1 });
    
    // Calculate days left
    const daysLeft = 20 - currentDay + 1;
    
    res.render('dashboard/index', {
      title: 'Dashboard - JKL Challenge',
      user,
      currentDay,
      daysLeft,
      todayPlan,
      todayProgress,
      submissionsToday, // Pass submissions count (0 or 1)
      tweetsCountToday, // Pass actual tweet count
      canSubmit,
      needsMinimum,
      recentProgress,
      challengeState
    });
    
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).send('Server error');
  }
});

// POST Submit Daily Progress
router.post('/submit', async (req, res) => {
  try {
    const { day_number, tweets_count, replies_count, quests_count, community_tasks_count, followers_count, tweet_links } = req.body;
    
    const user = await User.findById(req.session.user.id);
    const challengeState = await ChallengeState.getInstance();
    const currentDay = getCurrentDayNumber(challengeState.startDate);
    
    // Validate day number
    if (parseInt(day_number) !== currentDay) {
      return res.status(400).json({ error: 'Can only submit for current day' });
    }
    
    // Validate minimum tweets
    if (parseInt(tweets_count) < 4) {
      return res.redirect('/dashboard?error=minimum_not_met');
    }
    
    // Validate maximum tweets
    if (parseInt(tweets_count) > 5) {
      return res.redirect('/dashboard?error=maximum_exceeded');
    }
    
    // Parse tweet links (can be comma-separated or array)
    let linksArray = [];
    if (tweet_links) {
      if (Array.isArray(tweet_links)) {
        linksArray = tweet_links.filter(link => link.trim());
      } else {
        linksArray = tweet_links.split('\n').map(link => link.trim()).filter(link => link);
      }
    }
    
    // Calculate points
    const tweetPoints = parseInt(tweets_count) * 5;
    const replyPoints = parseInt(replies_count) * 1;
    const questPoints = parseInt(quests_count) * 10;
    const communityPoints = parseInt(community_tasks_count) * 3;
    const minimumBonus = parseInt(tweets_count) >= 4 ? 10 : 0;
    
    const totalPoints = tweetPoints + replyPoints + questPoints + communityPoints + minimumBonus;
    
    // Check if already submitted today
    let progress = await DailyProgress.findOne({
      user_id: user._id,
      day_number: currentDay
    });
    
    if (progress) {
      // Update existing (allow edit within same day)
      progress.tweets_count = parseInt(tweets_count);
      progress.replies_count = parseInt(replies_count);
      progress.quests_count = parseInt(quests_count);
      progress.community_tasks_count = parseInt(community_tasks_count);
      progress.followers_count = parseInt(followers_count);
      progress.tweet_links = linksArray;
      progress.points_earned = totalPoints;
      progress.submitted_at = new Date();
    } else {
      // Create new
      progress = new DailyProgress({
        user_id: user._id,
        day_number: currentDay,
        tweets_count: parseInt(tweets_count),
        replies_count: parseInt(replies_count),
        quests_count: parseInt(quests_count),
        community_tasks_count: parseInt(community_tasks_count),
        followers_count: parseInt(followers_count),
        tweet_links: linksArray,
        points_earned: totalPoints
      });
    }
    
    await progress.save();
    
    // Update user totals
    user.current_followers = parseInt(followers_count);
    user.last_submission_at = new Date();
    user.totals.tweets += parseInt(tweets_count);
    user.totals.replies += parseInt(replies_count);
    user.totals.quests += parseInt(quests_count);
    user.totals.community_tasks += parseInt(community_tasks_count);
    
    // Recalculate total points from all submissions
    const allProgress = await DailyProgress.find({ user_id: user._id });
    user.points = allProgress.reduce((sum, p) => sum + p.points_earned, 0);
    
    // Calculate streak (consecutive days)
    let streak = 1;
    for (let day = currentDay - 1; day >= 1; day--) {
      const hasSubmission = await DailyProgress.findOne({ 
        user_id: user._id,
        day_number: day
      });
      if (hasSubmission) {
        streak++;
      } else {
        break;
      }
    }
    user.streak = streak;
    
    await user.save();
    
    res.redirect('/dashboard?success=1');
    
  } catch (error) {
    console.error('Submit error:', error);
    res.status(500).send('Submission failed');
  }
});

module.exports = router;