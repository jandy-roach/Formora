const Poll = require('../models/Poll');
const Vote = require('../models/Vote');

// Create poll (safe version)
exports.createPoll = async (req, res) => {
  try {
    const { title, options, creatorId, allowRevote, startAt, endAt } = req.body;

    // validate required fields
    if (!title || !options || options.length < 2) {
      return res.status(400).json({ error: 'Title and at least 2 options are required.' });
    }

    // Convert options to proper format (in case frontend sends strings)
    const formattedOptions = options.map(opt =>
      typeof opt === 'string' ? { label: opt.trim(), votes: 0 } : opt
    );

    const poll = new Poll({
      title,
      options: formattedOptions,
      creatorId,
      allowRevote,
      startAt,
      endAt
    });

    await poll.save();
    return res.status(201).json(poll);
  } catch (err) {
    console.error('Poll creation error:', err);
    return res.status(500).json({ error: 'Poll creation failed on server' });
  }
};

// Get poll by ID (safe for voters)
exports.getPoll = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id).lean();
    if (!poll) return res.status(404).json({ message: 'Poll not found' });
    res.json(poll);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Vote
exports.vote = async (req, res) => {
  try {
    const { pollId, userId, optionIndex } = req.body;
    const poll = await Poll.findById(pollId);
    if (!poll) return res.status(404).json({ message: 'Poll not found' });

    // Time window check
    const now = new Date();
    if (poll.startAt && now < poll.startAt) return res.status(403).json({ message: 'Poll not started' });
    if (poll.endAt && now > poll.endAt) return res.status(403).json({ message: 'Poll ended' });

    // Existing vote?
    const existing = await Vote.findOne({ pollId, userId });
    if (existing && !poll.allowRevote) {
      return res.status(403).json({ message: 'Already voted' });
    }

    // Adjust counts for revote
    if (existing) {
      poll.options[existing.optionIndex].votes -= 1;
      existing.optionIndex = optionIndex;
      await existing.save();
    } else {
      await Vote.create({ pollId, userId, optionIndex });
    }

    // Increment new option
    poll.options[optionIndex].votes += 1;
    await poll.save();

    res.json({ message: 'Vote recorded', pollId: poll._id });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Results (creator or public, depending on settings)
exports.getResults = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id).lean();
    if (!poll) return res.status(404).json({ message: 'Poll not found' });

    const results = {
      title: poll.title,
      options: poll.options.map(o => o.label),
      votes: poll.options.map(o => o.votes),
      total: poll.options.reduce((a, b) => a + b.votes, 0),
    };

    res.json(results);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
