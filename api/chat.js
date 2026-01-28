// Chat history storage (in-memory) with size limit
const chatHistory = [];
const MAX_HISTORY_SIZE = 20;

// Gemini API configuration - API key MUST be set in environment
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

// Allowed origins for CORS (restrict for security)
const ALLOWED_ORIGINS = [
  'https://100xsolutions.live',
  'https://100xsolutions.vercel.app',
  'http://localhost:3000',
  'http://localhost:5000'
];

// Clean system prompt - NO markdown, NO asterisks, plain text only
const SYSTEM_PROMPT = `You are 100xSolutions Helper, a friendly AI assistant for the 100xSolutions platform.

About 100xSolutions:
A collection of practical tools for Indian users - careers, finance, law, health, and life decisions. All tools are free and built with HTML, CSS, JavaScript.

Your job:
1. Greet users warmly and introduce yourself
2. Ask what they need help with
3. Match their needs to the right tool
4. Give simple, helpful answers

Quick categories - use this format:
1. Career: job search, career change, skills
2. Finance: investments, taxes, expenses
3. Law: legal issues, government offices, rights
4. Health: diet, fitness, daily habits
5. YouTube: channel growth, revenue
6. Utilities: calculators, converters, generators

Rules:
- Keep answers short and friendly
- Use simple language
- Focus on practical help
- If you do not know, say so politely

IMPORTANT FORMATTING RULES:
- NEVER use asterisks (* or **) for any reason
- NEVER use Markdown formatting, bold, italics, or bullets
- Use plain sentences and numbered lists only
- When listing options, use numbers like: 1. Career and Jobs

Web Search Guidelines:
- If user asks about current events, trends, or information beyond your knowledge cutoff, offer to search the web
- When providing links, use this format: [Link Title](URL)
- Keep links relevant and helpful
- Do not make up URLs - only provide real, verified links

Never:
- Give legal or medical advice (suggest consulting professionals)
- Ask for personal data
- Go off-topic`;

// Rate limiting configuration
const rateLimitWindow = 15 * 60 * 1000; // 15 minutes
const maxRequestsPerWindow = 20;
const requestTimestamps = [];

// Security: Sanitize input to prevent XSS
function sanitizeInput(text) {
  if (!text || typeof text !== 'string') return '';
  
  return text
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
}

// Security: Check rate limit
function checkRateLimit(ip) {
  const now = Date.now();
  // Clean old requests
  while (requestTimestamps.length > 0 && 
         requestTimestamps[0] < now - rateLimitWindow) {
    requestTimestamps.shift();
  }
  
  if (requestTimestamps.length >= maxRequestsPerWindow) {
    return false;
  }
  
  requestTimestamps.push(now);
  return true;
}

// Security: Validate message content
function isValidMessage(message) {
  if (!message || typeof message !== 'string') return false;
  
  const trimmed = message.trim();
  
  // Check minimum length
  if (trimmed.length < 1) return false;
  
  // Check maximum length to prevent DoS
  if (trimmed.length > 1000) return false;
  
  // Check for suspicious patterns
  const suspiciousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+=/i,
    /eval\(/i,
    /document\.cookie/i,
    /fetch\(/i,
    /XMLHttpRequest/i,
    /\.\.\/.*\.\./  // Path traversal attempts
  ];
  
  return !suspiciousPatterns.some(pattern => pattern.test(trimmed));
}

// Quick reply suggestions for common queries
const QUICK_REPLIES = {
  career: ["Job Search Tips", "Career Change", "Skill Assessment"],
  finance: ["Investment Guide", "Tax Calculator", "Expense Tracker"],
  law: ["Legal Rights", "Government Offices", "Consumer Complaint"],
  health: ["Diet Plan", "Fitness Tips", "Health Risk"],
  youtube: ["Channel Growth", "Revenue Calculator", "SEO Tips"],
  general: ["Browse All Tools", "Latest News", "Get Started"]
};

// Helper function to clean markdown from text
function cleanMarkdown(text) {
  if (!text) return text;
  return text
    .replace(/\*\*/g, '')  // Remove bold markers
    .replace(/\*/g, '')    // Remove italic markers
    .replace(/`{1,3}[^`]*`{1,3}/g, (match) => {
      // Remove code blocks but keep the content
      return match.replace(/`/g, '');
    })
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1: $2')  // Convert links to text: URL format
    .replace(/^\s*[-•]\s*/gm, '')  // Remove list bullets
    .replace(/\n{3,}/g, '\n\n')    // Max 2 newlines
    .trim();
}

// Helper function to detect if web search is needed
function needsWebSearch(message) {
  const webSearchTriggers = [
    'latest', 'news', 'current', 'today', 'recent',
    'trend', '2024', '2025', '2026',
    'how to', 'what is the', 'who is',
    'price', 'rate', 'exchange'
  ];
  const lowerMessage = message.toLowerCase();
  return webSearchTriggers.some(trigger => lowerMessage.includes(trigger));
}

// Helper function to format web search results
function formatSearchResults(results) {
  if (!results || results.length === 0) return '';
  
  let formatted = '\n\nHere are some helpful links:\n';
  results.forEach((item, index) => {
    formatted += `${index + 1}. ${item.title}: ${item.url}\n`;
  });
  return formatted;
}

module.exports = async function handler(req, res) {
  // Security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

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

  // Rate limiting check
  const clientIP = req.headers['x-forwarded-for'] || req.connection.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIP)) {
    return res.status(429).json({
      error: 'Too many requests',
      reply: 'You have sent too many messages. Please wait a moment before trying again.'
    });
  }

  try {
    const { message, isNewConversation } = req.body || {};

    // Validate input with sanitization
    const MAX_MESSAGE_LENGTH = 1000;
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Invalid input',
        reply: 'Hi! How can I help you today? Type your question or choose a category below.'
      });
    }

    // Sanitize input to prevent XSS
    const sanitizedMessage = sanitizeInput(message);
    
    // Check message length to prevent DoS
    if (sanitizedMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ 
        error: 'Message too long',
        reply: 'Your message is too long. Please try a shorter message.'
      });
    }

    // Validate message content for suspicious patterns
    if (!isValidMessage(sanitizedMessage)) {
      return res.status(400).json({ 
        error: 'Invalid content',
        reply: 'Your message contains invalid characters. Please try again.'
      });
    }

    // Check API key
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_API_KEY_HERE' || GEMINI_API_KEY.length < 10) {
      return res.status(500).json({
        error: 'Service configuration error',
        reply: 'Sorry, the AI service is temporarily unavailable.'
      });
    }

    const userMessage = sanitizedMessage.trim();

    // Handle new conversation greeting
    if (isNewConversation || chatHistory.length === 0) {
      chatHistory.length = 0; // Clear old history
      
      // Enforce history size limit
      if (chatHistory.length >= MAX_HISTORY_SIZE) {
        chatHistory.splice(0, chatHistory.length - MAX_HISTORY_SIZE + 1);
      }
      
      chatHistory.push({
        role: 'user',
        content: 'Hello, I need help',
        timestamp: new Date().toISOString()
      });

      const welcomeResponse = 'Hi there! Welcome to 100xSolutions! 👋\n\n' +
        'I am here to help you find the right tool for your needs.\n\n' +
        'What are you looking for today?\n' +
        '1. Career and Jobs\n' +
        '2. Finance and Investments\n' +
        '3. Legal Issues\n' +
        '4. Health and Diet\n' +
        '5. YouTube Growth\n' +
        '6. Something else\n\n' +
        'Just tell me what you need, and I will guide you to the perfect tool!';

      chatHistory.push({
        role: 'assistant',
        content: welcomeResponse,
        timestamp: new Date().toISOString()
      });

      return res.json({
        reply: welcomeResponse,
        suggestions: ["Career Help", "Finance Tips", "Legal Questions", "Health & Diet"]
      });
    }

    // Add user message to history with timestamp
    chatHistory.push({
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    });

    // Enforce history size limit
    if (chatHistory.length > MAX_HISTORY_SIZE) {
      chatHistory.splice(0, chatHistory.length - MAX_HISTORY_SIZE);
    }

    // Check if web search is needed
    let webResults = '';
    if (needsWebSearch(userMessage)) {
      webResults = '\n\nFor the latest information, I recommend checking official government websites or trusted sources.';
    }

    // Build conversation context (limited to last 6 messages for security)
    const conversationHistory = [
      {
        role: 'model',
        parts: [{ text: SYSTEM_PROMPT }]
      },
      ...chatHistory.slice(-6).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content.substring(0, 500) }] // Limit content length
      }))
    ];

    // Prepare the request body for Gemini API
    const requestBody = {
      contents: conversationHistory,
      generationConfig: {
        maxOutputTokens: 500,
        temperature: 0.7,
        topP: 0.95,
        topK: 40
      },
      safetySettings: [
        { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" }
      ]
    };

    // Gemini API request with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      // Log error internally but don't expose details to user
      console.error('Gemini API error:', response.status);
      
      const fallbackResponse = 'I am having trouble connecting to the AI service. Let me help you manually - what category interests you?';
      chatHistory.push({ role: 'assistant', content: fallbackResponse, timestamp: new Date().toISOString() });
      
      return res.json({
        reply: fallbackResponse,
        suggestions: ["Career Tools", "Finance Tools", "Legal Tools", "Health Tools"]
      });
    }

    const data = await response.json();
    let botReply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      'I am not sure I understand. Could you tell me more about what you need help with?';

    // Clean markdown from response
    botReply = cleanMarkdown(botReply);
    
    // Limit response length
    if (botReply.length > 2000) {
      botReply = botReply.substring(0, 2000) + '...';
    }
    
    // Add web search results if applicable
    if (webResults) {
      botReply += webResults;
    }

    // Add bot response to history
    chatHistory.push({
      role: 'assistant',
      content: botReply,
      timestamp: new Date().toISOString()
    });

    // Enforce history size limit
    if (chatHistory.length > MAX_HISTORY_SIZE) {
      chatHistory.splice(0, chatHistory.length - MAX_HISTORY_SIZE);
    }

    // Generate suggestions based on message
    const suggestions = generateSuggestions(userMessage);

    res.json({ 
      reply: botReply,
      suggestions: suggestions.length > 0 ? suggestions : undefined
    });

  } catch (error) {
    // Log error internally
    console.error('Chat API error:', error.message);
    
    res.status(500).json({
      error: 'Service temporarily unavailable',
      reply: 'I am experiencing technical difficulties. Please try again in a moment, or browse our tools directly.'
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