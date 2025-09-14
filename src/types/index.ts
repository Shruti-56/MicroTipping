export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'participant';
  walletAddress: string;
  balance: number;
}

export interface Campaign {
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

export interface Post {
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

export interface Transaction {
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
