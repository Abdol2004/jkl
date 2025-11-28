const mongoose = require('mongoose');
const promptBankSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    enum: ['gm', 'ragebait', 'education', 'inspiration', 'shitpost', 'engagement', 'motivation']
  },
  title: String,
  content: {
    type: String,
    required: true
  },
  tags: [String],
  usage_count: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const PromptBank = mongoose.model('PromptBank', promptBankSchema);
module.exports = PromptBank;