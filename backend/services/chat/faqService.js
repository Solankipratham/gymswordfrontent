const supabase = require('../../config/db');

const DEFAULT_POLICIES = {
  shipping: 'Standard delivery usually takes 3-7 business days. Shipping fees and free-shipping thresholds are shown at checkout.',
  returns: 'Returns and exchanges depend on item condition and policy eligibility. Customers should keep products unused, unworn, and in original packaging.',
  refunds: 'Refunds are processed after cancellation or return approval and are credited to the original payment method when applicable.',
  support: 'Customers can contact GymSword support at support@gymsword.com.',
};

const getFaqs = async ({ limit = 8 } = {}) => {
  const { data, error } = await supabase
    .from('faqs')
    .select('question, answer, category, position')
    .eq('is_active', true)
    .order('position')
    .limit(limit);

  if (error) {
    console.error('[chat/faq] FAQ load failed:', error.message);
    return [];
  }
  return data || [];
};

const getPolicyContext = async () => {
  const faqs = await getFaqs({ limit: 8 });
  return {
    defaults: DEFAULT_POLICIES,
    faqs,
  };
};

module.exports = {
  getFaqs,
  getPolicyContext,
};
