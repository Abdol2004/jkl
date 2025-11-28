require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const { PromptBank, ChallengeState } = require('../models/DailyProgress');
const { generateUserPlan } = require('../utils/planGenerator');

const GM_PROMPTS = [
  "GM web3 ☀️ Another day, another chance to build", "GM GM 🐸 Say it back and let's grow together",
  "GM beautiful people 💙 Who's grinding today?", "GM if you see this 🧃 Let's make today productive",
  "GM Web3 📍 Let's make noise today", "GM family ✨ What's your target today?",
  "GM degens 🐉 One tweet can change everything", "GM GM ☀️ If you reply, I'm engaging your last 5 posts",
  "GM builders 👷‍♂️ Show up again today", "GM champions 🏆 You didn't come this far for nothing",
  "GM early birds 🌅 Let's cook today", "GM gm community 💚 Drop your wins below",
  "GM Web3 warriors ⚔️ Another battle, another victory", "GM legends 🎯 What's your move today?",
  "GM everyone 🌟 Consistency beats talent", "GM GM frens 🤝 Let's support each other",
  "GM crypto fam 💎 Diamond hands only", "GM innovators 🚀 Today's the day",
  "GM hustlers 💪 Outwork everyone silently", "GM visionaries 👁️ See what others can't",
  "GM grinders ⚙️ Small wins compound", "GM risk-takers 🎲 Fortune favors the bold",
  "GM dreamers 💭 Make it reality today", "GM winners 🏆 Losers complain, you execute",
  "GM soldiers ⚔️ One more day of discipline", "GM pioneers 🗺️ Chart your own path",
  "GM creators 🎨 Your work speaks volumes", "GM believers 🙏 Trust the process",
  "GM achievers 🎯 Goals don't hit themselves", "GM survivors 💪 You've made it this far",
  "GM warriors 🛡️ Defend your dreams", "GM alphas 🐺 Lead by example",
  "GM investors 📈 Long-term thinking wins", "GM builders 🏗️ Rome wasn't built in a day",
  "GM networkers 🔗 Your circle = your net worth", "GM learners 📚 Every day is school",
  "GM movers 🏃 Action beats perfection", "GM thinkers 🧠 Strategy before execution",
  "GM doers ✅ Talk less, do more", "GM planners 📝 Fail to plan = plan to fail",
  "GM executors ⚡ Ideas without action die", "GM persisters 🔄 Quit never",
  "GM adapters 🦎 Change is the only constant", "GM innovators 💡 Create, don't copy",
  "GM disruptors 💥 Break the mold", "GM entrepreneurs 💼 Risk = reward",
  "GM investors 💰 Time > money", "GM traders 📊 Green days ahead",
  "GM hodlers 💎 Weak hands shake out", "GM analysts 🔍 Data doesn't lie",
  "GM strategists ♟️ Think 10 moves ahead"
];

const EDUCATIONAL_TITLES = [
  "I studied the X algorithm for 30 days — Here's the cheatcode",
  "Stop chasing followers. Do this instead",
  "You're losing opportunities because of these 5 mistakes",
  "How I went from ghost account → paid gigs in 6 weeks",
  "The hidden Web3 jobs that people gatekeep",
  "Why 90% of newcomers fail (and how to be the 10%)",
  "The blueprint for going viral as a beginner",
  "I audited your X profile. Here's what you're doing wrong",
  "The growth formula no one tells you",
  "The psychology behind viral tweets",
  "How to monetize 1,000 followers (actually)",
  "5 Web3 income streams you're sleeping on",
  "The reply guy strategy that got me noticed",
  "Thread writing secrets from 100K+ impressions",
  "How to land your first Web3 gig with zero experience",
  "Content calendar that actually works",
  "Engagement tactics that feel organic",
  "Why your tweets don't go viral (honest breakdown)",
  "How to build authority in 90 days",
  "The networking playbook for introverts"
];

const RAGEBAIT_PROMPTS = [
  "Why do people make Web3 harder than it actually is?",
  "Some of you complain but refuse to learn basic stuff",
  "Most 'experts' don't practice what they preach",
  "Web3 is not for lazy people. Sorry.",
  "Some of you want success but hate consistency",
  "Stop blaming market. The problem is your execution",
  "A lot of people are in Web3 for vibes, not growth",
  "You claim you want a job, yet can't write one tweet daily",
  "Beginner doesn't mean unserious",
  "Nobody owes you engagement. Earn it."
];

const INSPIRATION_TOPICS = [
  "Your first failure", "Why you chose Web3", "Your worst mistake",
  "How you overcame fear", "Your first $10 in crypto", "First rejection",
  "How you learned consistency", "Why you stopped comparing", "Your turning point",
  "What motivates you", "Being broke & grinding", "Your big insecurity",
  "Your first win", "A moment you nearly quit", "Your family not understanding you",
  "Your first Web3 lesson", "A friend who inspired you", "Building discipline",
  "Your daily routine", "How you deal with stress", "How you networked",
  "A mistake that cost you", "A win that changed your mindset", "A day you were proud",
  "Your first risk", "Your learning phase", "When you found your niche",
  "First time someone trusted you", "What you want to achieve", "Your personal mission"
];

const MOTIVATION_POSTS = [
  "Nobody is coming to save you. It's you vs you.",
  "One tweet per day can change your life.",
  "Most people quit early. Don't be most people.",
  "Keep showing up even when nobody is watching.",
  "You're one connection away from a job.",
  "Your consistency will become someone's envy.",
  "Struggle now so you can flex later.",
  "Discipline >>> motivation",
  "You don't need 100 followers. You need 1 opportunity.",
  "Be the person you promised to become."
];

const ENGAGEMENT_POSTS = [
  "What's that Web3 mistake you'll never repeat again?",
  "Are you bullish or bored this month?",
  "If you're a small account trying to grow, reply with your niche",
  "How did you make your first $100 in Web3?",
  "What's your Web3 goal for this week?",
  "Drop your best Web3 advice in one sentence",
  "If you haven't gotten a web3 job in the last month, say Hi 👋",
  "Small accounts only: introduce yourself below",
  "What's the hardest part of being in Web3 right now?",
  "If you could restart your Web3 journey, what would you change?"
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data (optional)
    console.log('🗑️  Clearing existing data...');
    await PromptBank.deleteMany({});
    await ChallengeState.deleteMany({});
    
    // Create Challenge State
    console.log('📊 Creating Challenge State...');
    await ChallengeState.create({
      challengeActive: false,
      maxUsers: 15,
      registeredCount: 0,
      registrationOpen: true
    });

    // Seed GM Prompts
    console.log('💬 Seeding GM Prompts...');
    const gmPrompts = GM_PROMPTS.map(content => ({
      category: 'gm',
      content,
      tags: ['gm', 'morning', 'greeting']
    }));
    await PromptBank.insertMany(gmPrompts);

    // Seed Educational Titles
    console.log('📚 Seeding Educational Titles...');
    const eduPrompts = EDUCATIONAL_TITLES.map(content => ({
      category: 'education',
      title: content,
      content: `Create a viral X thread based on this title:\n"${content}"\n\nRequirements:\n- Hook must be aggressive\n- Use simple words\n- Use emotional triggers\n- Make it skimmable\n- Add CTA at end\n- Format like a real Web3 KOL`,
      tags: ['education', 'thread', 'tutorial']
    }));
    await PromptBank.insertMany(eduPrompts);

    // Seed Ragebait
    console.log('🔥 Seeding Ragebait Prompts...');
    const ragePrompts = RAGEBAIT_PROMPTS.map(content => ({
      category: 'ragebait',
      content: `Generate a SAFE ragebait tweet based on this topic:\n"${content}"\n\nImportant:\n- No drama\n- No calling out people\n- No targeting identities\n- No project attacks\nTone: Direct, bold, punchy.`,
      tags: ['ragebait', 'controversial', 'opinion']
    }));
    await PromptBank.insertMany(ragePrompts);

    // Seed Inspiration Topics
    console.log('✨ Seeding Inspiration Topics...');
    const inspPrompts = INSPIRATION_TOPICS.map(content => ({
      category: 'inspiration',
      title: content,
      content: `Turn your story about "${content}" into a viral inspirational tweet with:\n• A punchy hook\n• Emotional delivery\n• A lesson\n• A strong CTA`,
      tags: ['inspiration', 'story', 'personal']
    }));
    await PromptBank.insertMany(inspPrompts);

    // Seed Motivation
    console.log('💪 Seeding Motivation Prompts...');
    const motivPrompts = MOTIVATION_POSTS.map(content => ({
      category: 'motivation',
      content,
      tags: ['motivation', 'mindset', 'hustle']
    }));
    await PromptBank.insertMany(motivPrompts);

    // Seed Engagement
    console.log('🤝 Seeding Engagement Prompts...');
    const engagePrompts = ENGAGEMENT_POSTS.map(content => ({
      category: 'engagement',
      content,
      tags: ['engagement', 'farming', 'community']
    }));
    await PromptBank.insertMany(engagePrompts);

    console.log('✅ Database seeded successfully!');
    console.log(`📝 Total prompts created: ${GM_PROMPTS.length + EDUCATIONAL_TITLES.length + RAGEBAIT_PROMPTS.length + INSPIRATION_TOPICS.length + MOTIVATION_POSTS.length + ENGAGEMENT_POSTS.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seed();