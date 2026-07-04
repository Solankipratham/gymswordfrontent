const supabase = require('../../config/db');
const { getRecentOrders } = require('./orderLookupService');

const getMembershipLevel = (totalEarnedCoins) => {
  if (totalEarnedCoins >= 1000) return 'Platinum';
  if (totalEarnedCoins >= 500) return 'Gold';
  if (totalEarnedCoins >= 100) return 'Silver';
  return 'Bronze';
};

const getWalletContext = async (userId, walletCoins = 0) => {
  const { data, error } = await supabase
    .from('wallet_transactions')
    .select('coins, description, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) {
    console.error('[chat/userContext] wallet transactions failed:', error.message);
  }

  const transactions = data || [];
  const totalDebits = transactions
    .filter((tx) => Number(tx.coins) < 0)
    .reduce((sum, tx) => sum + Math.abs(Number(tx.coins) || 0), 0);
  const referralCoins = transactions
    .filter((tx) => Number(tx.coins) > 0 && String(tx.description || '').toLowerCase().includes('referral'))
    .reduce((sum, tx) => sum + (Number(tx.coins) || 0), 0);
  const totalEarnedCoins = Number(walletCoins || 0) + totalDebits;

  return {
    availableCoins: Number(walletCoins || 0),
    totalEarnedCoins,
    referralCoins,
    membershipLevel: getMembershipLevel(totalEarnedCoins),
    recentTransactions: transactions,
  };
};

const getWishlistContext = async (userId) => {
  const { data, error } = await supabase
    .from('wishlist')
    .select('product_id, products(name, price, sale_price, stock, stock_quantity)')
    .eq('user_id', userId)
    .limit(8);

  if (error) {
    console.error('[chat/userContext] wishlist failed:', error.message);
    return [];
  }

  return (data || []).map((item) => ({
    product_id: item.product_id,
    name: item.products?.name || '',
    price: Number(item.products?.sale_price || item.products?.price || 0),
    stock: Number(item.products?.stock_quantity ?? item.products?.stock ?? 0),
  }));
};

const getReferralContext = async (userId) => {
  const { data: user } = await supabase
    .from('users')
    .select('referral_code')
    .eq('id', userId)
    .maybeSingle();

  const { data, error } = await supabase
    .from('referrals')
    .select('reward_coins, reward_given, created_at')
    .eq('referrer_id', userId)
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) {
    console.error('[chat/userContext] referrals failed:', error.message);
  }

  const referrals = data || [];
  return {
    referral_code: user?.referral_code || '',
    total_referrals: referrals.length,
    total_coins_earned: referrals
      .filter((referral) => referral.reward_given)
      .reduce((sum, referral) => sum + (Number(referral.reward_coins) || 0), 0),
  };
};

const buildUserContext = async (user) => {
  if (!user || !user.id) {
    return {
      authenticated: false,
      user: null,
      wallet: null,
      wishlist: [],
      referrals: null,
      recentOrders: [],
    };
  }

  const [wallet, wishlist, referrals, recentOrders] = await Promise.all([
    getWalletContext(user.id, user.wallet_coins),
    getWishlistContext(user.id),
    getReferralContext(user.id),
    getRecentOrders(user.id, { limit: 3 }),
  ]);

  return {
    authenticated: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      public_id: user.public_id,
    },
    wallet,
    wishlist,
    referrals,
    recentOrders,
  };
};

module.exports = {
  buildUserContext,
};
