// Types are imported directly where needed to avoid circular dependencies
// Using inline type definitions to avoid import issues

interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'participant';
  walletAddress: string;
  balance: number;
}

interface Campaign {
  id: string;
  title: string;
  description: string;
  adminId: string;
  budget: number;
  reachLimit: number;
  rewardPerReach: number;
  startDate: string;
  endDate: string;
  participants: string[];
  status: 'active' | 'completed' | 'paused';
}

interface Post {
  id: string;
  campaignId: string;
  participantId: string;
  twitterUrl: string;
  likes: number;
  reach: number;
  rewardEarned: number;
  status: 'pending' | 'verified' | 'paid';
  createdAt: string;
}

interface Transaction {
  id: string;
  from: string;
  to: string;
  amount: number;
  type: 'reward' | 'deposit' | 'withdrawal';
  campaignId?: string;
  postId?: string;
  timestamp: string;
  hash: string;
}

const STORAGE_KEYS = {
  CAMPAIGNS: 'likess_campaigns',
  POSTS: 'likess_posts',
  TRANSACTIONS: 'likess_transactions',
  ADMIN_WALLET: 'likess_admin_wallet'
};

// Initialize dummy data if not exists
export const initializeDummyData = () => {
  // User data initialization is handled in userStorage.ts
  // This function only handles campaigns, posts, and transactions

  if (!localStorage.getItem(STORAGE_KEYS.CAMPAIGNS)) {
    const dummyCampaigns: Campaign[] = [
      {
        id: 'campaign-1',
        title: 'DeFi Summer 2024',
        description: 'Promote our new DeFi protocol with engaging content',
        adminId: 'admin-1',
        budget: 5000,
        reachLimit: 1000,
        rewardPerReach: 2,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        participants: ['participant-1', 'participant-2'],
        status: 'active'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.CAMPAIGNS, JSON.stringify(dummyCampaigns));
  }

  if (!localStorage.getItem(STORAGE_KEYS.POSTS)) {
    const dummyPosts: Post[] = [
      {
        id: 'post-1',
        campaignId: 'campaign-1',
        participantId: 'participant-1',
        twitterUrl: 'https://twitter.com/alice_crypto/status/1234567890',
        likes: 245,
        reach: 1200,
        rewardEarned: 2400,
        status: 'verified',
        createdAt: new Date().toISOString()
      },
      {
        id: 'post-2',
        campaignId: 'campaign-1',
        participantId: 'participant-2',
        twitterUrl: 'https://twitter.com/bob_trader/status/0987654321',
        likes: 180,
        reach: 850,
        rewardEarned: 1700,
        status: 'verified',
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(dummyPosts));
  }

  if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
    const dummyTransactions: Transaction[] = [
      {
        id: 'tx-1',
        from: 'admin-1',
        to: 'participant-1',
        amount: 2400,
        type: 'reward',
        campaignId: 'campaign-1',
        postId: 'post-1',
        timestamp: new Date().toISOString(),
        hash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890'
      },
      {
        id: 'tx-2',
        from: 'admin-1',
        to: 'participant-2',
        amount: 1700,
        type: 'reward',
        campaignId: 'campaign-1',
        postId: 'post-2',
        timestamp: new Date().toISOString(),
        hash: '0x9876543210987654321098765432109876543210987654321098765432109876'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(dummyTransactions));
  }
};


export const getCampaigns = (): Campaign[] => {
  const campaigns = localStorage.getItem(STORAGE_KEYS.CAMPAIGNS);
  return campaigns ? JSON.parse(campaigns) : [];
};

export const getCampaignById = (id: string): Campaign | null => {
  const campaigns = getCampaigns();
  return campaigns.find(campaign => campaign.id === id) || null;
};

export const createCampaign = (campaign: Campaign): void => {
  const campaigns = getCampaigns();
  campaigns.push(campaign);
  localStorage.setItem(STORAGE_KEYS.CAMPAIGNS, JSON.stringify(campaigns));
};

export const updateCampaign = (campaign: Campaign): void => {
  const campaigns = getCampaigns();
  const index = campaigns.findIndex(c => c.id === campaign.id);
  if (index !== -1) {
    campaigns[index] = campaign;
    localStorage.setItem(STORAGE_KEYS.CAMPAIGNS, JSON.stringify(campaigns));
  }
};

export const getPosts = (): Post[] => {
  const posts = localStorage.getItem(STORAGE_KEYS.POSTS);
  return posts ? JSON.parse(posts) : [];
};

export const getPostsByCampaign = (campaignId: string): Post[] => {
  const posts = getPosts();
  return posts.filter(post => post.campaignId === campaignId);
};

export const getPostsByParticipant = (participantId: string): Post[] => {
  const posts = getPosts();
  return posts.filter(post => post.participantId === participantId);
};

export const createPost = (post: Post): void => {
  const posts = getPosts();
  posts.push(post);
  localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
};

export const updatePost = (post: Post): void => {
  const posts = getPosts();
  const index = posts.findIndex(p => p.id === post.id);
  if (index !== -1) {
    posts[index] = post;
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
  }
};

export const getTransactions = (): Transaction[] => {
  const transactions = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  return transactions ? JSON.parse(transactions) : [];
};

export const getTransactionsByUser = (userId: string): Transaction[] => {
  const transactions = getTransactions();
  return transactions.filter(tx => tx.from === userId || tx.to === userId);
};

export const createTransaction = (transaction: Transaction): void => {
  const transactions = getTransactions();
  transactions.push(transaction);
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
};
