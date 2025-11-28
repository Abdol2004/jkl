const express = require('express');
const router = express.Router();
const PromptBank  = require('../models/PromptBank');
const { authMiddleware } = require('../middleware/auth');
const User = require('../models/User');

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    
    res.render('resources/index', {
      title: 'Resources - JKL Challenge',
      user,
      activeTab: 'all'
    });
  } catch (error) {
    console.error('Resources error:', error);
    res.status(500).send('Server error');
  }
});

router.get('/gm-prompts', async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const gmPrompts = await PromptBank.find({ category: 'gm' }).limit(100);
    
    res.render('resources/gm-prompts', {
      title: 'GM Prompts - Resources',
      user,
      prompts: gmPrompts,
      activeTab: 'gm'
    });
  } catch (error) {
    console.error('GM prompts error:', error);
    res.status(500).send('Server error');
  }
});

router.get('/education', async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const educationPrompts = await PromptBank.find({ category: 'education' });
    
    res.render('resources/education', {
      title: 'Educational Content - Resources',
      user,
      prompts: educationPrompts,
      activeTab: 'education'
    });
  } catch (error) {
    console.error('Education error:', error);
    res.status(500).send('Server error');
  }
});

router.get('/ragebait', async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const ragebaitPrompts = await PromptBank.find({ category: 'ragebait' });
    
    res.render('resources/ragebait', {
      title: 'Ragebait Generator - Resources',
      user,
      prompts: ragebaitPrompts,
      activeTab: 'ragebait'
    });
  } catch (error) {
    console.error('Ragebait error:', error);
    res.status(500).send('Server error');
  }
});

router.get('/inspiration', async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const inspirationTopics = await PromptBank.find({ category: 'inspiration' });
    
    res.render('resources/inspiration', {
      title: 'Inspiration Generator - Resources',
      user,
      topics: inspirationTopics,
      activeTab: 'inspiration'
    });
  } catch (error) {
    console.error('Inspiration error:', error);
    res.status(500).send('Server error');
  }
});

router.get('/motivation', async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const motivationPrompts = await PromptBank.find({ category: 'motivation' });
    
    res.render('resources/motivation', {
      title: 'Motivation Generator - Resources',
      user,
      prompts: motivationPrompts,
      activeTab: 'motivation'
    });
  } catch (error) {
    console.error('Motivation error:', error);
    res.status(500).send('Server error');
  }
});
router.get('/shitposting', async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const shitpostingPrompts = await PromptBank.find({ category: 'shitposting' });
    
    res.render('resources/shitposting', {
      title: 'Shitposting Generator - Resources',
      user,
      prompts: shitpostingPrompts,
      activeTab: 'shitposting'
    });
  } catch (error) {
    console.error('Shitposting error:', error);
    res.status(500).send('Server error');
  }
});

router.get('/engagement', async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const engagementPrompts = await PromptBank.find({ category: 'engagement' });
    
    res.render('resources/engagement', {
      title: 'Engagement Farming - Resources',
      user,
      prompts: engagementPrompts,
      activeTab: 'engagement'
    });
  } catch (error) {
    console.error('Engagement error:', error);
    res.status(500).send('Server error');
  }
});

module.exports = router;