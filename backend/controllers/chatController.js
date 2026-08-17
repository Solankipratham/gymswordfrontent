const { handleChat } = require('../services/chatbotService');
const { sendSuccess, sendError } = require('../utils/helpers');

const chat = async (req, res) => {
  try {
    const { message, conversation } = req.body;
    if (!message || typeof message !== 'string' || !message.trim()) {
      return sendError(res, 'Message is required', 400);
    }

    const result = await handleChat({
      message,
      conversation,
      user: req.user || null,
    });

    return sendSuccess(res, {
      data: {
        reply: result.reply,
        conversation: result.conversation,
        intent: result.intent,
        products: result.data?.products || [],
        categories: result.data?.categories || [],
        order: result.data?.order || null,
        authenticated: result.data?.authenticated || false,
      },
    });
  } catch (err) {
    console.error('[chatController] Chat error:', err.message);
    sendError(res, err.message || 'AI service temporarily unavailable. Please try again.', err.statusCode || 500);
  }
};

module.exports = { chat };
