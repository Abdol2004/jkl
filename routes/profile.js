const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/profiles/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    res.render('profile/index', {
      title: 'Profile - JKL Challenge',
      user,
      success: req.query.success,
      error: req.query.error
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).send('Server error');
  }
});

router.post('/update', upload.single('profile_pic'), async (req, res) => {
  try {
    const { name, niche, current_followers } = req.body;
    const user = await User.findById(req.session.user.id);
    
    if (name) user.name = name;
    if (niche) user.niche = niche;
    if (current_followers) user.current_followers = parseInt(current_followers);
    if (req.file) user.profile_pic_path = `/uploads/profiles/${req.file.filename}`;
    
    await user.save();
    
    req.session.user.name = user.name;
    
    res.redirect('/profile?success=1');
  } catch (error) {
    console.error('Profile update error:', error);
    res.redirect('/profile?error=1');
  }
});

module.exports = router;