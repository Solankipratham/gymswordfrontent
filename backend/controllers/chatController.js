const { handleChat } = require('../services/chatbotService');
const { sendSuccess, sendError } = require('../utils/helpers');

const chat = async (req, res) => {
  console.log("✅ CHAT CONTROLLER CALLED");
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
      reply: result.reply,
      conversation: result.conversation,
      intent: result.intent,
      data: result.data,
    });
  } catch (err) {
    console.error('[chatController] Chat error:', err.message);
    sendError(res, err.message || 'AI service temporarily unavailable. Please try again.', err.statusCode || 500);
  }
};

module.exports = { chat };
