// utils/planGenerator.js

const GM_VARIANTS = [
  'gm gm web3', 'gm web3', 'can i get a gm back?', 'gm gm web3 engage with everyone',
  'Can I get a gm? 💚', 'GM IF YOU SAY IT BACK 🩷', 'GM Beautiful people ❤️🤍', 
  'Gm Gm 🐸 If you reply, I\'m following you', 'GM web3 ☀️ Another day to build',
  'GM GM 🧃 Who\'s grinding today?'
];

const EDUCATIVE_TOPICS = [
  { title: 'I studied the X algorithm for 30 days — Here\'s the cheatcode', type: 'thread' },
  { title: 'Stop chasing followers. Do this instead', type: 'single' },
  { title: 'You\'re losing opportunities because of these 5 mistakes', type: 'thread' },
  { title: 'How I went from ghost account → paid gigs in 6 weeks', type: 'thread' },
  { title: 'The hidden Web3 jobs that people gatekeep', type: 'thread' },
  { title: 'Why 90% of newcomers fail (and how to be the 10%)', type: 'thread' },
  { title: 'The blueprint for going viral as a beginner', type: 'thread' },
  { title: 'I audited your X profile. Here\'s what you\'re doing wrong', type: 'single' },
  { title: 'The growth formula no one tells you', type: 'thread' },
  { title: 'The psychology behind viral tweets', type: 'thread' }
];

const RAGEBAIT_SAFE = [
  'Why do people make Web3 harder than it actually is?',
  'Some of you complain but refuse to learn basic stuff',
  'Most "experts" don\'t practice what they preach',
  'Web3 is not for lazy people. Sorry.',
  'Some of you want success but hate consistency',
  'Stop blaming market. The problem is your execution',
  'A lot of people are in Web3 for vibes, not growth',
  'You claim you want a job, yet can\'t write one tweet daily',
  'Beginner doesn\'t mean unserious',
  'Nobody owes you engagement. Earn it.'
];

const ENGAGEMENT_FORMATS = [
  'What\'s that Web3 mistake you\'ll never repeat again?',
  'Are you bullish or bored this month?',
  'If you\'re a small account trying to grow, reply with your niche',
  'How did you make your first $100 in Web3?',
  'What\'s your Web3 goal for this week?',
  'Drop your best Web3 advice in one sentence',
  'If you haven\'t gotten a web3 job in the last month, say Hi 👋',
  'Small accounts only: introduce yourself below'
];

const WILDCARD_OPTIONS = [
  { type: 'meme', desc: 'Create a relatable Web3 meme' },
  { type: 'inspiration', desc: 'Share your Web3 journey story' },
  { type: 'motivation', desc: 'Post powerful motivation for Web3 builders' },
  { type: 'shitpost', desc: 'Funny observation about Web3 life' },
  { type: 'trend', desc: 'Jump on a trending Web3 topic' }
];

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generateUserPlan(niche, username) {
  const plan = {};
  
  // Shuffle arrays for uniqueness
  const shuffledGM = shuffleArray(GM_VARIANTS);
  const shuffledEducative = shuffleArray(EDUCATIVE_TOPICS);
  const shuffledRagebait = shuffleArray(RAGEBAIT_SAFE);
  const shuffledEngagement = shuffleArray(ENGAGEMENT_FORMATS);
  const shuffledWildcard = shuffleArray(WILDCARD_OPTIONS);
  
  for (let day = 1; day <= 20; day++) {
    plan[`day${day}`] = {
      day_number: day,
      tasks: [
        {
          id: `task_gm_${day}`,
          type: 'gm',
          title: 'Morning GM Tweet',
          description: 'Post your GM tweet before 9 AM and reply to 50 other GMs',
          gm_variant: shuffledGM[day % shuffledGM.length],
          hint: 'Use the GM Prompt Generator or your own PFP. Be authentic!',
          points: 5,
          required: true,
          deadline: '09:00'
        },
        {
          id: `task_educate_${day}`,
          type: 'educate',
          title: shuffledEducative[day % shuffledEducative.length].title,
          description: `Create ${shuffledEducative[day % shuffledEducative.length].type === 'thread' ? 'a thread' : 'a single tweet'} about this topic`,
          format: shuffledEducative[day % shuffledEducative.length].type,
          hint: 'Use the Educational Thread Generator for structure. Hook must be strong!',
          points: 10,
          required: true
        },
        {
          id: `task_ragebait_${day}`,
          type: 'ragebait',
          title: 'Safe Ragebait Post',
          description: shuffledRagebait[day % shuffledRagebait.length],
          hint: 'Be bold but not mean. Direct, not dramatic. Use the Ragebait Generator.',
          points: 8,
          required: false
        },
        {
          id: `task_engage_${day}`,
          type: 'engage',
          title: 'Engagement Farming',
          description: shuffledEngagement[day % shuffledEngagement.length],
          hint: 'Make it conversational, not desperate. Check Engagement Prompts.',
          points: 7,
          required: true
        },
        {
          id: `task_wildcard_${day}`,
          type: 'wildcard',
          title: `Wildcard: ${shuffledWildcard[day % shuffledWildcard.length].type}`,
          description: shuffledWildcard[day % shuffledWildcard.length].desc,
          hint: 'Be creative! This is your chance to showcase personality.',
          points: 5,
          required: false
        }
      ],
      min_posts: 4,
      max_posts: 5,
      bonus_points: {
        consistency: 2,
        minimum_met: 10
      }
    };
  }
  
  return plan;
}

function getCurrentDayNumber(challengeStartDate) {
  if (!challengeStartDate) return 0;
  
  const now = new Date();
  const start = new Date(challengeStartDate);
  const diffTime = now - start;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  return Math.min(diffDays + 1, 20);
}

function isChallengeExpired(challengeStartDate, durationDays = 20) {
  if (!challengeStartDate) return false;
  
  const now = new Date();
  const start = new Date(challengeStartDate);
  const endDate = new Date(start);
  endDate.setDate(endDate.getDate() + durationDays);
  
  return now > endDate;
}

module.exports = {
  generateUserPlan,
  getCurrentDayNumber,
  isChallengeExpired,
  GM_VARIANTS,
  EDUCATIVE_TOPICS,
  RAGEBAIT_SAFE,
  ENGAGEMENT_FORMATS,
  WILDCARD_OPTIONS
};