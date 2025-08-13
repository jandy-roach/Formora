const express = require('express');
const router = express.Router();
const { analyzeText, hfTextClassification } = require('../utils/aiHelper');

// POST /api/ai/analyze (OpenAI)
router.post('/analyze', async (req, res) => {
  const { input } = req.body;
  try {
    const result = await analyzeText(input);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/ai/check-expectation (Hugging Face)
router.post('/check-expectation', async (req, res) => {
  try {
    const { text } = req.body; // user answer or summary text
    const result = await hfTextClassification(text);
    res.json({ success: true, result });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

module.exports = router;
