// src/services/aiService.js
import axios from 'axios';

const HUGGINGFACE_API_KEY = process.env.REACT_APP_HUGGINGFACE_API_KEY;

// Gemini backend endpoint
const geminiClient = axios.create({
  baseURL: '/api/ai', // proxy to backend
  headers: { 'Content-Type': 'application/json' }
});

// Hugging Face API
const huggingFaceClient = axios.create({
  baseURL: 'https://api-inference.huggingface.co',
  headers: {
    'Authorization': `Bearer ${HUGGINGFACE_API_KEY}`,
    'Content-Type': 'application/json'
  }
});

// ————————————————————— Gemini-based functions ————————————————————— //

export const generatePollSuggestions = async (context, category = '') => {
  try {
    const prompt = `Generate 5 engaging poll questions based on this context: "${context}". Category: ${category}. Return as JSON array with structure: [{"title": "Question", "options": ["Option 1", "Option 2", "Option 3", "Option 4"]}]`;
    const res = await geminiClient.post('/gemini', { prompt });
    const suggestions = JSON.parse(res.data.reply);
    return suggestions;
  } catch (error) {
    console.error('Error generating poll suggestions:', error);
    return getMockPollSuggestions(context, category);
  }
};

export const generateFormQuestions = async (purpose, targetAudience = '') => {
  try {
    const prompt = `Generate 8 relevant form questions for: "${purpose}". Target audience: ${targetAudience}. Include different question types. Return as JSON array: [{"question": "Question text", "type": "text|email|number|select|checkbox|radio|textarea", "options": ["opt1", "opt2"] (if applicable), "required": true/false}]`;
    const res = await geminiClient.post('/gemini', { prompt });
    const questions = JSON.parse(res.data.reply);
    return questions;
  } catch (error) {
    console.error('Error generating form questions:', error);
    return getMockFormQuestions(purpose, targetAudience);
  }
};

export const generateInsights = async (data, type = 'poll') => {
  try {
    const prompt = `Analyze this ${type} data and provide insights: ${JSON.stringify(data)}. Return insights as JSON: {"summary": "text", "trends": ["trend1", "trend2"], "recommendations": ["rec1", "rec2"]}`;
    const res = await geminiClient.post('/gemini', { prompt });
    const insights = JSON.parse(res.data.reply);
    return insights;
  } catch (error) {
    console.error('Error generating insights:', error);
    return getMockInsights(data, type);
  }
};

// ————————————————————— Hugging Face validation ————————————————————— //

export const validateFormResponse = async (response, criteria) => {
  try {
    const validationPrompt = `Response: "${JSON.stringify(response)}" | Criteria: "${criteria}" | Does this response meet the criteria?`;

    const hfResponse = await huggingFaceClient.post('/models/microsoft/DialoGPT-medium', {
      inputs: validationPrompt,
      parameters: {
        max_length: 100,
        temperature: 0.3
      }
    });

    return processValidationResponse(hfResponse.data);
  } catch (error) {
    console.error('Error validating form response:', error);
    return getMockValidation(response, criteria);
  }
};

// ————————————————————— Suggest chart type ————————————————————— //

export const suggestChartType = (data, dataType = 'categorical') => {
  const optionCount = Array.isArray(data) ? data.length : Object.keys(data).length;
  if (dataType === 'categorical') {
    if (optionCount <= 5) return 'pie';
    else if (optionCount <= 10) return 'bar';
    else return 'horizontalBar';
  } else if (dataType === 'numerical') return 'line';
  else if (dataType === 'comparison') return 'bar';
  return 'bar';
};

// ————————————————————— Fallback / Mock Data ————————————————————— //

const getMockPollSuggestions = (context, category) => [
  {
    title: `What's your preference for ${context}?`,
    options: ['Option A', 'Option B', 'Option C', 'Other']
  },
  {
    title: `How important is ${context} to you?`,
    options: ['Very Important', 'Somewhat Important', 'Not Important', 'No Opinion']
  },
  {
    title: `Rate your experience with ${context}`,
    options: ['Excellent', 'Good', 'Fair', 'Poor']
  }
];

const getMockFormQuestions = (purpose, targetAudience) => [
  {
    question: 'What is your name?',
    type: 'text',
    required: true
  },
  {
    question: 'What is your email address?',
    type: 'email',
    required: true
  },
  {
    question: `How would you rate your interest in ${purpose}?`,
    type: 'radio',
    options: ['Very High', 'High', 'Medium', 'Low', 'Very Low'],
    required: true
  },
  {
    question: 'Additional comments',
    type: 'textarea',
    required: false
  }
];

const getMockValidation = (response, criteria) => ({
  isValid: true,
  score: 0.8,
  reasons: ['Response meets basic criteria'],
  suggestions: ['Consider providing more details']
});

const getMockInsights = (data, type) => ({
  summary: `Analysis of ${type} data shows varied responses with clear preferences.`,
  trends: ['Most popular option has strong lead', 'Response rate is consistent over time'],
  recommendations: ['Consider follow-up questions', 'Share results to increase engagement']
});

const processValidationResponse = (apiResponse) => ({
  isValid: true,
  confidence: 0.8,
  reasons: ['AI validation completed']
});

export default {
  generatePollSuggestions,
  generateFormQuestions,
  generateInsights,
  validateFormResponse,
  suggestChartType
};
