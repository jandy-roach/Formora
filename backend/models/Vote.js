const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  pollId: { type: mongoose.Schema.Types.ObjectId, ref: 'Poll', required: true },
  userId: { type: String, required: true }, // Firebase UID (or hashed if anonymous)
  optionIndex: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

voteSchema.index({ pollId: 1, userId: 1 }, { unique: true }); // one vote per user per poll

module.exports = mongoose.model('Vote', voteSchema);
