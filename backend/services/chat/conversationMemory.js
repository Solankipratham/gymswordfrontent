const VALID_ROLES = new Set(['user', 'assistant', 'system']);
const MAX_HISTORY = 12;
const MAX_CONTENT_LENGTH = 1200;

const cleanContent = (content) => {
  if (typeof content !== 'string') return '';
  return content.replace(/\s+/g, ' ').trim().slice(0, MAX_CONTENT_LENGTH);
};

const normalizeConversation = (conversation = []) => {
  if (!Array.isArray(conversation)) return [];

  return conversation
    .filter((message) => message && VALID_ROLES.has(message.role))
    .map((message) => ({
      role: message.role,
      content: cleanContent(message.content),
    }))
    .filter((message) => message.content)
    .slice(-MAX_HISTORY);
};

const buildConversation = (conversation, message) => {
  const history = normalizeConversation(conversation);
  const userMessage = cleanContent(message);
  if (!userMessage) return history;
  return [...history, { role: 'user', content: userMessage }].slice(-MAX_HISTORY);
};

module.exports = {
  buildConversation,
  normalizeConversation,
};
