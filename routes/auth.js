const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const { ChallengeState } = require('../models/ChallengeState'); // Correct import
const DailyProgress = require('../models/DailyProgress');
const { generateUserPlan } = require('../utils/planGenerator');

// Multer configuration for profile pictures
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/profiles/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// GET Register Page
router.get('/register', async (req, res) => {
  try {
    const challengeState = await ChallengeState.getInstance();
    
    // Check if registration is closed
    if (challengeState.registeredCount >= challengeState.maxUsers || !challengeState.registrationOpen) {
      return res.render('auth/register-closed', {
        title: 'Registration Closed',
        maxUsers: challengeState.maxUsers
      });
    }
    
    res.render('auth/register', {
      title: 'Register - JKL Challenge',
      spotsLeft: challengeState.maxUsers - challengeState.registeredCount,
      error: null
    });
  } catch (error) {
    console.error('Register page error:', error);
    res.status(500).send('Server error');
  }
});

// POST Register
router.post('/register', upload.single('profile_pic'), async (req, res) => {
  try {
    const { name, x_username, secret_key, initial_followers, niche } = req.body;
    
    // Validate required fields
    if (!name || !x_username || !secret_key || !niche) {
      return res.render('auth/register', {
        title: 'Register - JKL Challenge',
        spotsLeft: 15,
        error: 'All fields are required'
      });
    }
    
    // Check if challenge is full
    const challengeState = await ChallengeState.getInstance();
    if (challengeState.registeredCount >= challengeState.maxUsers) {
      return res.render('auth/register-closed', {
        title: 'Registration Closed',
        maxUsers: challengeState.maxUsers
      });
    }
    
    // Check if username already exists
    const existingUser = await User.findOne({ x_username: x_username.toLowerCase() });
    if (existingUser) {
      return res.render('auth/register', {
        title: 'Register - JKL Challenge',
        spotsLeft: challengeState.maxUsers - challengeState.registeredCount,
        error: 'Username already registered'
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(secret_key, 10);
    
    // Generate personalized 20-day plan
    const userPlan = generateUserPlan(niche, x_username);
    
    // Create user
    const newUser = new User({
      name,
      x_username: x_username.toLowerCase(),
      secret_key_hashed: hashedPassword,
      niche,
      initial_followers: parseInt(initial_followers) || 0,
      current_followers: parseInt(initial_followers) || 0,
      profile_pic_path: req.file ? `/uploads/profiles/${req.file.filename}` : '/images/default-avatar.png',
      plan: userPlan,
      slot_locked: true
    });
    
    await newUser.save();
    
    // Update challenge state
    challengeState.registeredCount += 1;
    if (challengeState.registeredCount >= challengeState.maxUsers) {
      challengeState.registrationOpen = false;
    }
    await challengeState.save();
    
    // Auto-login
    req.session.user = {
      id: newUser._id,
      name: newUser.name,
      x_username: newUser.x_username
    };
    
    res.redirect('/dashboard');
    
  } catch (error) {
    console.error('Registration error:', error);
    res.render('auth/register', {
      title: 'Register - JKL Challenge',
      spotsLeft: 15,
      error: 'Registration failed. Please try again.'
    });
  }
});

// GET Login Page
router.get('/login', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.render('auth/login', {
    title: 'Login - JKL Challenge',
    error: null
  });
});

// POST Login
router.post('/login', async (req, res) => {
  try {
    const { x_username, secret_key } = req.body;
    
    if (!x_username || !secret_key) {
      return res.render('auth/login', {
        title: 'Login - JKL Challenge',
        error: 'Please provide username and password'
      });
    }
    
    // Find user
    const user = await User.findOne({ x_username: x_username.toLowerCase() });
    if (!user) {
      return res.render('auth/login', {
        title: 'Login - JKL Challenge',
        error: 'Invalid credentials'
      });
    }
    
    // Verify password
    const isMatch = await bcrypt.compare(secret_key, user.secret_key_hashed);
    if (!isMatch) {
      return res.render('auth/login', {
        title: 'Login - JKL Challenge',
        error: 'Invalid credentials'
      });
    }
    
    // Set session
    req.session.user = {
      id: user._id,
      name: user.name,
      x_username: user.x_username
    };
    
    res.redirect('/dashboard');
    
  } catch (error) {
    console.error('Login error:', error);
    res.render('auth/login', {
      title: 'Login - JKL Challenge',
      error: 'Login failed. Please try again.'
    });
  }
});

// GET Logout
router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/');
  });
});

module.exports = router;