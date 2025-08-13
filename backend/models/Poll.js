const mongoose = require('mongoose');

const pollSchema = new mongoose.Schema({
  creatorId: { type: String, required: true }, // Firebase UID
  title: { type: String, required: true },
  description: String,
  options: [{ label: String, votes: { type: Number, default: 0 } }],
  // Controls
  allowMultipleVotes: { type: Boolean, default: false },
  allowRevote: { type: Boolean, default: false },
  isAnonymous: { type: Boolean, default: false },
  showVoterIdentity: { type: Boolean, default: false },
  showTotals: { type: Boolean, default: true },
  // Timing
  startAt: Date,
  endAt: Date,
  // Visibility
  publicResults: { type: Boolean, default: false },
  showRunnerUps: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Poll', pollSchema);
