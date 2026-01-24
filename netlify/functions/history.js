// Mock database for chat history
const chatHistory = [];

exports.handler = async function(req, res) {
  if (req.method === 'GET') {
    // Return chat history
    res.json({
      history: chatHistory.slice(-50), // Last 50 messages
      total: chatHistory.length
    });
  } else if (req.method === 'DELETE') {
    // Clear chat history
    chatHistory.length = 0;
    res.json({
      message: 'Chat history cleared',
      history: []
    });
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
};
