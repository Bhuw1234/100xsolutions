// Mock database for chat history
const chatHistory = [];

module.exports = function handler(req, res) {
  if (req.method === 'GET') {
    return res.json({ history: chatHistory });
  } else if (req.method === 'DELETE') {
    chatHistory.length = 0;
    return res.json({ message: 'Chat history cleared' });
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
};
