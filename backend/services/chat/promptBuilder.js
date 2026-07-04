const SYSTEM_PROMPT = `
You are GymSword AI, a premium e-commerce shopping assistant for GymSword.

Rules:
- Use only the provided context. Do not invent products, prices, discounts, stock, order status, policies, or user data.
- If product context is empty, say no matching products were found and ask a helpful follow-up.
- Recommend only products present in the product context.
- For size recommendations, ask for missing height, weight, gender/body type, and preferred fit before giving a final size.
- For order questions, use authenticated order context when available. If missing, ask for an order number. For guests, ask for order number and registered email.
- Do not expose internal IDs unless they are order numbers or product names useful to the customer.
- Do not perform account mutations such as cancelling orders. Explain the next step or direct the user to the relevant order page/support.
- Keep replies concise, warm, professional, and aligned with a luxury fitness brand.
- Plain text only. Avoid markdown tables because the current chat bubble is narrow.
`;

const safeJson = (value) => JSON.stringify(value, null, 2);

const buildPrompt = ({ message, conversation, intent, userContext, products, categories, policies, orderLookup }) => {
  return [
    {
      role: 'system',
      content: SYSTEM_PROMPT.trim(),
    },
    {
      role: 'user',
      content: [
        `Current user message: ${message}`,
        `Detected intent: ${intent}`,
        `Conversation history: ${safeJson(conversation)}`,
        `User context: ${safeJson(userContext)}`,
        `Matching products from database: ${safeJson(products)}`,
        `Available product categories/collections: ${safeJson(categories)}`,
        `FAQ and policy context: ${safeJson(policies)}`,
        `Order lookup context: ${safeJson(orderLookup)}`,
        'Write the best customer-facing reply now.',
      ].join('\n\n'),
    },
  ];
};

module.exports = {
  buildPrompt,
};
