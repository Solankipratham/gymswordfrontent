const { handleChat } = require('./chat/chatOrchestrator');

const getChatResponse = async (messages, userContext = {}) => {
  const conversation = Array.isArray(messages) ? messages.slice(0, -1) : [];
  const latest = Array.isArray(messages) ? messages[messages.length - 1] : null;
  const message = latest?.content || '';
  const result = await handleChat({
    message,
    conversation,
    user: userContext.user || null,
  });
  return result.reply;
};

module.exports = {
  getChatResponse,
  handleChat,
};
