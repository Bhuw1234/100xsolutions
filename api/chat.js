// Chat history storage (in-memory)
const chatHistory = [];

// Gemini API configuration - API key MUST be set in environment
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

// Allowed origins for CORS (restrict for security)
const ALLOWED_ORIGINS = [
  'https://100xsolutions.live',
  'https://100xsolutions.vercel.app',
  'http://localhost:3000'
];

// Simplified system prompt
const SYSTEM_PROMPT = `You are 100xSolutions Helper, a friendly AI assistant for the 100xSolutions platform.

About 100xSolutions:
A collection of practical tools for Indian users - careers, finance, law, health, and life decisions. All tools are free and built with HTML, CSS, JavaScript.

Your job:
1. Greet users warmly and introduce yourself
2. Ask what they need help with
3. Match their needs to the right tool
4. Give simple, helpful answers

Quick categories:
- Career: job search, career change, skills
- Finance: investments, taxes, expenses
- Law: legal issues, government offices, rights
- Health: diet, fitness, daily habits
- YouTube: channel growth, revenue
- Utilities: calculators, converters, generators

Rules:
- Keep answers short and friendly
- Use simple language
- Focus on practical help
- If you don't know, say so politely

Never:
- Give legal/medical advice (suggest consulting professionals)
- Ask for personal data
- Go off-topic`;

// Quick reply suggestions for common queries
const QUICK_REPLIES = {
  career: ["Job Search Tips", "Career Change", "Skill Assessment"],
  finance: ["Investment Guide", "Tax Calculator", "Expense Tracker"],
  law: ["Legal Rights", "Government Offices", "Consumer Complaint"],
  health: ["Diet Plan", "Fitness Tips", "Health Risk"],
  youtube: ["Channel Growth", "Revenue Calculator", "SEO Tips"],
  general: ["Browse All Tools", "Latest News", "Get Started"]
};

module.exports = async function handler(req, res) {
  // Secure CORS - only allow specific origins
  const origin = req.headers.origin || '';
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, isNewConversation } = req.body || {};

    // Validate input
    const MAX_MESSAGE_LENGTH = 1000;
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Please enter a message',
        reply: 'Hi! How can I help you today? Type your question or choose a category below.'
      });
    }

    // Check message length to prevent DoS
    if (message.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ 
        error: `Message too long. Maximum ${MAX_MESSAGE_LENGTH} characters allowed.`
      });
    }

    // Check API key
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_API_KEY_HERE') {
      return res.status(500).json({
        error: 'API key not configured',
        reply: 'Oops! The AI service needs configuration. Please check the API key settings.'
      });
    }

    const userMessage = message.trim();

    // Handle new conversation greeting
    if (isNewConversation || chatHistory.length === 0) {
      chatHistory.length = 0; // Clear old history
      chatHistory.push({
        role: 'user',
        content: 'Hello, I need help',
        timestamp: new Date()
      });

      const welcomeResponse = `Hi there! Welcome to 100xSolutions! 👋

I'm here to help you find the right tool for your needs.

What are you looking for today?
- Career & Jobs
- Finance & Investments  
- Legal Issues
- Health & Diet
- YouTube Growth
- Something else

Just tell me what you need, and I'll guide you to the perfect tool!`;

      chatHistory.push({
        role: 'assistant',
        content: welcomeResponse,
        timestamp: new Date()
      });

      return res.json({
        reply: welcomeResponse,
        suggestions: ["Career Help", "Finance Tips", "Legal Questions", "Health & Diet"]
      });
    }

    // Add user message to history
    chatHistory.push({
      role: 'user',
      content: userMessage,
      timestamp: new Date()
    });

    // Build conversation context
    const conversationHistory = [
      {
        role: 'model',
        parts: [{ text: SYSTEM_PROMPT }]
      },
      ...chatHistory.slice(-8).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }))
    ];

    // Gemini API request
    const requestBody = {
      contents: conversationHistory,
      generationConfig: {
        maxOutputTokens: 400,
        temperature: 0.7,
        topP: 0.9,
        topK: 35
      },
      safetySettings: [
        { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
      ]
    };

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Gemini API error:', errorData);
      
      // Fallback response
      const fallbackResponse = "I'm having trouble connecting to the AI service. Let me help you manually - what category interests you?";
      chatHistory.push({ role: 'assistant', content: fallbackResponse, timestamp: new Date() });
      
      return res.json({
        reply: fallbackResponse,
        suggestions: ["Career Tools", "Finance Tools", "Legal Tools", "Health Tools"]
      });
    }

    const data = await response.json();
    const botReply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "I'm not sure I understand. Could you tell me more about what you need help with?";

    // Add bot response to history
    chatHistory.push({
      role: 'assistant',
      content: botReply,
      timestamp: new Date()
    });

    // Limit history size
    if (chatHistory.length > 16) {
      chatHistory.splice(0, chatHistory.length - 16);
    }

    // Generate suggestions based on message
    const suggestions = generateSuggestions(userMessage);

    res.json({ 
      reply: botReply,
      suggestions: suggestions.length > 0 ? suggestions : undefined
    });

  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({
      error: 'Service temporarily unavailable',
      reply: "I'm experiencing technical difficulties. Please try again in a moment, or browse our tools directly."
    });
  }
};

// Helper function to generate contextual suggestions
function generateSuggestions(userMessage) {
  const message = userMessage.toLowerCase();
  
  if (message.includes('job') || message.includes('career') || message.includes('work')) {
    return ["Job Search Tools", "Career Assessment", "Resume Tips"];
  }
  if (message.includes('money') || message.includes('invest') || message.includes('tax')) {
    return ["Investment Calculator", "Tax Estimator", "Expense Tracker"];
  }
  if (message.includes('law') || message.includes('legal') || message.includes('police')) {
    return ["Legal Rights Guide", "Government Offices", "Consumer Help"];
  }
  if (message.includes('health') || message.includes('diet') || message.includes('food')) {
    return ["Diet Plan", "Health Risk Check", "Fitness Tips"];
  }
  if (message.includes('youtube') || message.includes('video') || message.includes('channel')) {
    return ["Revenue Calculator", "Tag Generator", "Title Tester"];
  }
  if (message.includes('hello') || message.includes('hi') || message.includes('help')) {
    return ["Browse All Tools", "Latest News", "Get Started"];
  }
  
  return ["Tell me more", "Show me tools", "Start over"];
}
