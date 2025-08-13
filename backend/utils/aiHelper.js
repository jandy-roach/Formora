const fetch = (...args) => import('node-fetch').then(({ default: f }) => f(...args));
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

// === 🟢 Gemini (Google Generative AI) text generation ===
async function generateGeminiText(prompt) {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Gemini Error:", error.message);
    throw new Error("Failed to process Gemini request.");
  }
}

// === 🟣 Hugging Face text classification ===
async function hfTextClassification(inputText, model = 'distilbert-base-uncased-finetuned-sst-2-english') {
  try {
    const res = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}` },
      body: JSON.stringify({ inputs: inputText })
    });
    if (!res.ok) throw new Error(`HF error: ${res.status}`);
    const result = await res.json();
    return result;
  } catch (error) {
    console.error("Hugging Face Error:", error.message);
    throw new Error("Failed to process Hugging Face request.");
  }
}

module.exports = {
  generateGeminiText,
  hfTextClassification
};
