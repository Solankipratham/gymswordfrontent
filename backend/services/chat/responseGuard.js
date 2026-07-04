const buildFallbackReply = ({ intent, products, orderLookup, userContext, policies }) => {
  if (orderLookup?.needsOrderId) {
    return userContext?.authenticated
      ? 'I can help track that. Please share your GymSword order number, for example GS-000123.'
      : 'I can help track your order. Please share your order number and the email used at checkout.';
  }

  if (orderLookup?.notFound) {
    return 'I could not find that order with the details provided. Please double-check the order number, or contact support@gymsword.com for help.';
  }

  if (intent === 'product_search') {
    if (!products || products.length === 0) {
      return 'I could not find matching products in the current GymSword catalog. Try another product type, color, or category and I will search again.';
    }
    const lines = products.slice(0, 4).map((product) => {
      const stock = product.in_stock ? `In stock: ${product.stock}` : 'Out of stock';
      return `${product.name} - Rs. ${product.effective_price}. ${stock}.`;
    });
    return `I found these GymSword products:\n\n${lines.join('\n')}\n\nTell me your preferred size, color, or fit and I can narrow this down.`;
  }

  if (intent === 'wallet_rewards' && userContext?.authenticated && userContext.wallet) {
    return `You have ${userContext.wallet.availableCoins} GymSword coins. Your membership level is ${userContext.wallet.membershipLevel}. You can use eligible coins during checkout.`;
  }

  if (intent === 'referral' && userContext?.authenticated && userContext.referrals) {
    return `Your referral code is ${userContext.referrals.referral_code}. You have ${userContext.referrals.total_referrals} referrals and ${userContext.referrals.total_coins_earned} referral coins earned.`;
  }

  const support = policies?.defaults?.support || 'You can contact GymSword support at support@gymsword.com.';
  return `I can help with GymSword products, sizes, orders, shipping, returns, wallet coins, referrals, and policies. ${support}`;
};

const guardReply = (reply, context) => {
  const text = typeof reply === 'string' ? reply.trim() : '';
  if (!text) return buildFallbackReply(context);
  return text.slice(0, 2500);
};

module.exports = {
  buildFallbackReply,
  guardReply,
};
