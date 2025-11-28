const taskTemplateSchema = new mongoose.Schema({
  day_number: {
    type: Number,
    required: true,
    min: 1,
    max: 20
  },
  task_type: {
    type: String,
    required: true,
    enum: ['gm', 'educate', 'ragebait', 'engage', 'wildcard', 'inspiration', 'motivation', 'shitpost']
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  points: {
    type: Number,
    default: 5
  },
  hint_prompts: [{
    type: String
  }],
  examples: [{
    type: String
  }]
}, {
  timestamps: true
});

const TaskTemplate = mongoose.model('TaskTemplate', taskTemplateSchema);

module.exports = { DailyProgress, ChallengeState, PromptBank, TaskTemplate };