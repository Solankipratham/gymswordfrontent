const { buildConversation } = require('./conversationMemory');
const { classifyIntent, INTENTS } = require('./intentService');
const { searchProducts, getCategories } = require('./productSearchService');
const { getPolicyContext } = require('./faqService');
const { lookupOrder } = require('./orderLookupService');
const { buildUserContext } = require('./userContextService');
const { buildPrompt } = require('./promptBuilder');
const { generateReply } = require('./aiClient');
const { buildFallbackReply, guardReply } = require('./responseGuard');

const shouldSearchProducts = (intent) =>
  [INTENTS.PRODUCT_SEARCH, INTENTS.SIZE_RECOMMENDATION, INTENTS.GENERAL].includes(intent);

const shouldLoadPolicies = (intent) =>
  [INTENTS.FAQ_POLICY, INTENTS.SIZE_RECOMMENDATION, INTENTS.GENERAL].includes(intent);

const shouldLookupOrder = (intent) => intent === INTENTS.ORDER_LOOKUP;

const handleChat = async ({ message, conversation, user }) => {
  const cleanedMessage = typeof message === 'string' ? message.trim() : '';
  if (!cleanedMessage) {
    const error = new Error('Message is required');
    error.statusCode = 400;
    throw error;
  }

  const normalizedConversation = buildConversation(conversation, cleanedMessage);
  const intent = classifyIntent(cleanedMessage);

  const [userContext, productContext, categories, policyContext, orderLookup] = await Promise.all([
    buildUserContext(user),
    shouldSearchProducts(intent) ? searchProducts(cleanedMessage) : Promise.resolve({ query: '', products: [] }),
    getCategories(),
    shouldLoadPolicies(intent) ? getPolicyContext() : Promise.resolve({ defaults: {}, faqs: [] }),
    shouldLookupOrder(intent) ? lookupOrder({ message: cleanedMessage, user }) : Promise.resolve(null),
  ]);

  const context = {
    intent,
    products: productContext.products,
    categories,
    policies: policyContext,
    orderLookup,
    userContext,
  };

  const prompt = buildPrompt({
    message: cleanedMessage,
    conversation: normalizedConversation.slice(0, -1),
    intent,
    userContext,
    products: productContext.products,
    categories,
    policies: policyContext,
    orderLookup,
  });

 console.log("Prompt:", prompt);

const reply = await generateReply({
  messages: prompt,
  fallback: () => buildFallbackReply(context),
});

console.log("Raw AI Reply:", reply);

const finalReply = guardReply(reply, context);

console.log("Final Reply:", finalReply);

return {
  reply: finalReply,
  intent,
  data: {
    products: productContext.products,
    categories,
    order: orderLookup?.order || null,
    authenticated: userContext.authenticated,
  },
  conversation: [...normalizedConversation, { role: "assistant", content: finalReply }],
};
};

module.exports = {
  handleChat,
};
