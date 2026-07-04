const INTENTS = {
  PRODUCT_SEARCH: 'product_search',
  ORDER_LOOKUP: 'order_lookup',
  SIZE_RECOMMENDATION: 'size_recommendation',
  FAQ_POLICY: 'faq_policy',
  WALLET_REWARDS: 'wallet_rewards',
  REFERRAL: 'referral',
  MEMBERSHIP: 'membership',
  GENERAL: 'general',
};

const patterns = [
  [INTENTS.ORDER_LOOKUP, /\b(order|track|tracking|delivery status|invoice|cancel|return my order|where is)\b/i],
  [INTENTS.SIZE_RECOMMENDATION, /\b(size|fit|height|weight|measurement|loose|regular fit|oversized|compression)\b/i],
  [INTENTS.WALLET_REWARDS, /\b(wallet|coin|coins|reward|points|balance|redeem)\b/i],
  [INTENTS.REFERRAL, /\b(referral|refer|invite|friend|code)\b/i],
  [INTENTS.MEMBERSHIP, /\b(membership|member|tier|bronze|silver|gold|platinum|benefit)\b/i],
  [INTENTS.FAQ_POLICY, /\b(shipping|return|refund|exchange|policy|faq|support|contact|payment|cod)\b/i],
  [INTENTS.PRODUCT_SEARCH, /\b(product|shop|buy|price|stock|available|availability|color|colour|hoodie|jogger|shirt|t-shirt|sports bra|legging|jacket|shorts|top|collection|category)\b/i],
];

const classifyIntent = (message) => {
  const text = String(message || '');
  for (const [intent, pattern] of patterns) {
    if (pattern.test(text)) return intent;
  }
  return INTENTS.GENERAL;
};

const extractOrderNumber = (message) => {
  const text = String(message || '');
  const match = text.match(/\b(?:GS[-\s]?)?0*(\d{1,8})\b/i);
  return match ? match[1] : null;
};

const extractSearchTerms = (message) => {
  const text = String(message || '').toLowerCase();
  return text
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\b(show|find|search|recommend|suggest|need|want|buy|for|me|my|please|best|top|product|products|price|prices|available|availability|stock|in|the|a|an|some|all|gym|wear|gymwear)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

module.exports = {
  INTENTS,
  classifyIntent,
  extractOrderNumber,
  extractSearchTerms,
};
