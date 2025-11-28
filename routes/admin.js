const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { ChallengeState } = require('../models/ChallengeState'); // Correct import
const DailyProgress = require('../models/DailyProgress');

/* 
 * ⚠️ WARNING: SECURITY RISK ⚠️
 * 
 * This /admin route has NO AUTHENTICATION as per user request.
 * In production, you MUST add authentication middleware.
 * 
 * Anyone with access to /admin can:
 * - Start/stop challenges
 * - Reset all user data
 * - Modify user scores
 * - Export sensitive data
 * 
 * TO SECURE THIS:
 * 1. Uncomment adminAuthMiddleware below
 * 2. Set ADMIN_ACCESS_KEY in .env
 * 3. Add middleware to all routes
 * 
 * Or implement proper admin user authentication.
 */

// Optional simple admin auth (currently disabled)
const adminAuthMiddleware = (req, res, next) => {
  const providedKey = req.headers['x-admin-key'] || req.query.key;
  if (providedKey === process.env.ADMIN_ACCESS_KEY) {
    return next();
  }
  res.status(403).send('Forbidden: Invalid admin key');
};

// GET Admin Dashboard
router.get('/', async (req, res) => {
  try {
    const challengeState = await ChallengeState.getInstance();
    const users = await User.find().sort({ points: -1, current_followers: -1 });
    
    const totalSubmissions = await DailyProgress.countDocuments();
    const activeToday = await DailyProgress.countDocuments({
      submitted_at: { 
        $gte: new Date(new Date().setHours(0, 0, 0, 0)) 
      }
    });
    
    res.render('admin/index', {
      title: 'Admin Panel - JKL Challenge',
      challengeState,
      users,
      totalSubmissions,
      activeToday,
      stats: {
        totalUsers: users.length,
        spotsLeft: challengeState.maxUsers - users.length
      }
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).send('Server error');
  }
});

// POST Start Challenge
router.post('/start', async (req, res) => {
  try {
    const challengeState = await ChallengeState.getInstance();
    
    if (challengeState.challengeActive) {
      return res.redirect('/admin?error=already_active');
    }
    
    challengeState.challengeActive = true;
    challengeState.startDate = new Date();
    
    // Calculate end date (20 days from now)
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 20);
    challengeState.endDate = endDate;
    
    await challengeState.save();
    
    // Unlock all user slots
    await User.updateMany({}, { slot_locked: false });
    
    res.redirect('/admin?success=challenge_started');
  } catch (error) {
    console.error('Start challenge error:', error);
    res.redirect('/admin?error=start_failed');
  }
});

// POST Stop Challenge
router.post('/stop', async (req, res) => {
  try {
    const challengeState = await ChallengeState.getInstance();
    challengeState.challengeActive = false;
    await challengeState.save();
    
    res.redirect('/admin?success=challenge_stopped');
  } catch (error) {
    console.error('Stop challenge error:', error);
    res.redirect('/admin?error=stop_failed');
  }
});

// POST Reset Challenge (DANGEROUS)
router.post('/reset', async (req, res) => {
  try {
    // Reset challenge state
    const challengeState = await ChallengeState.getInstance();
    challengeState.challengeActive = false;
    challengeState.startDate = null;
    challengeState.endDate = null;
    challengeState.registeredCount = 0;
    challengeState.registrationOpen = true;
    await challengeState.save();
    
    // Delete all daily progress
    await DailyProgress.deleteMany({});
    
    // Reset all users (or delete them)
    // Option 1: Reset stats
    await User.updateMany({}, {
      points: 0,
      streak: 0,
      current_followers: '$initial_followers',
      last_submission_at: null,
      slot_locked: true,
      'totals.tweets': 0,
      'totals.replies': 0,
      'totals.quests': 0,
      'totals.community_tasks': 0
    });
    
    // Option 2: Delete all users (uncomment if needed)
    // await User.deleteMany({});
    
    res.redirect('/admin?success=challenge_reset');
  } catch (error) {
    console.error('Reset challenge error:', error);
    res.redirect('/admin?error=reset_failed');
  }
});

// POST Toggle Registration
router.post('/toggle-registration', async (req, res) => {
  try {
    const challengeState = await ChallengeState.getInstance();
    challengeState.registrationOpen = !challengeState.registrationOpen;
    await challengeState.save();
    
    res.redirect('/admin?success=registration_toggled');
  } catch (error) {
    console.error('Toggle registration error:', error);
    res.redirect('/admin?error=toggle_failed');
  }
});

// GET User Details
router.get('/user/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).send('User not found');
    }
    
    const progress = await DailyProgress.find({ user_id: user._id })
      .sort({ day_number: 1 });
    
    res.render('admin/user-detail', {
      title: `Admin - ${user.name}`,
      user,
      progress
    });
  } catch (error) {
    console.error('User detail error:', error);
    res.status(500).send('Server error');
  }
});

// POST Add Manual Points
router.post('/user/:id/add-points', async (req, res) => {
  try {
    const { points, reason } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).send('User not found');
    }
    
    user.points += parseInt(points);
    user.admin_notes = (user.admin_notes || '') + `\n[${new Date().toISOString()}] Added ${points} points: ${reason}`;
    await user.save();
    
    res.redirect(`/admin/user/${user._id}?success=points_added`);
  } catch (error) {
    console.error('Add points error:', error);
    res.redirect('/admin?error=add_points_failed');
  }
});

// GET Export CSV
router.get('/export-csv', async (req, res) => {
  try {
    const users = await User.find().sort({ points: -1 });
    
    let csv = 'Rank,Name,Username,Niche,Initial Followers,Current Followers,Followers Gained,Points,Streak,Tweets,Replies,Quests,Community Tasks\n';
    
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      const followersGained = user.current_followers - user.initial_followers;
      csv += `${i + 1},${user.name},${user.x_username},${user.niche},${user.initial_followers},${user.current_followers},${followersGained},${user.points},${user.streak},${user.totals.tweets},${user.totals.replies},${user.totals.quests},${user.totals.community_tasks}\n`;
    }
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=jkl_challenge_export.csv');
    res.send(csv);
  } catch (error) {
    console.error('Export CSV error:', error);
    res.status(500).send('Export failed');
  }
});

// DELETE User
router.delete('/user/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Delete user's progress
    await DailyProgress.deleteMany({ user_id: user._id });
    
    // Delete user
    await User.findByIdAndDelete(req.params.id);
    
    // Update challenge state
    const challengeState = await ChallengeState.getInstance();
    challengeState.registeredCount = await User.countDocuments();
    if (challengeState.registeredCount < challengeState.maxUsers) {
      challengeState.registrationOpen = true;
    }
    await challengeState.save();
    
    res.json({ success: true });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Delete failed' });
  }
});

module.exports = router;