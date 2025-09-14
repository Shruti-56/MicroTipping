import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useAuth } from '../contexts/AuthContext';
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  LogOut,
  Copy,
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  Twitter
} from 'lucide-react';
import { 
  getCampaigns, 
  getTransactionsByUser, 
  getPostsByParticipant,
  createPost,
  updateCampaign
} from '../lib/storage';
import { updateUser } from '../lib/userStorage';

// Using inline type definition to avoid import issues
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

const ParticipantDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [balance, setBalance] = useState(user?.balance || 0);
  const [showBalance, setShowBalance] = useState(false);
  const [copied, setCopied] = useState(false);
  const [campaigns, setCampaigns] = useState(getCampaigns().filter(c => c.status === 'active'));
  const [transactions, setTransactions] = useState(getTransactionsByUser(user?.id || ''));
  const [posts, setPosts] = useState(getPostsByParticipant(user?.id || ''));
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<string>('');
  
  // Post form state
  const [postForm, setPostForm] = useState({
    twitterUrl: ''
  });

  useEffect(() => {
    if (user) {
      setBalance(user.balance);
      setCampaigns(getCampaigns().filter(c => c.status === 'active'));
      setTransactions(getTransactionsByUser(user.id));
      setPosts(getPostsByParticipant(user.id));
    }
  }, [user]);

  const handleCopyAddress = () => {
    if (user?.walletAddress) {
      navigator.clipboard.writeText(user.walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleJoinCampaign = (campaignId: string) => {
    const campaign = campaigns.find(c => c.id === campaignId);
    if (!campaign || !user) return;

    const updatedCampaign = {
      ...campaign,
      participants: [...campaign.participants, user.id]
    };

    updateCampaign(updatedCampaign);
    setCampaigns(getCampaigns().filter(c => c.status === 'active'));
  };

  const handleCreatePost = () => {
    if (!user || !selectedCampaign || !postForm.twitterUrl) return;

    // Simulate analytics
    const likes = Math.floor(Math.random() * 500) + 50;
    const reach = Math.floor(Math.random() * 2000) + 200;
    
    const campaign = campaigns.find(c => c.id === selectedCampaign);
    const rewardEarned = campaign ? Math.min(reach, campaign.reachLimit) * campaign.rewardPerReach : 0;

    const newPost: Post = {
      id: `post-${Date.now()}`,
      campaignId: selectedCampaign,
      participantId: user.id,
      twitterUrl: postForm.twitterUrl,
      likes,
      reach,
      rewardEarned,
      status: 'verified',
      createdAt: new Date().toISOString()
    };

    createPost(newPost);
    setPosts(getPostsByParticipant(user.id));
    setShowCreatePost(false);
    setPostForm({ twitterUrl: '' });
    setSelectedCampaign('');

    // Update user balance
    const updatedBalance = balance + rewardEarned;
    setBalance(updatedBalance);
    const updatedUser = { ...user, balance: updatedBalance };
    updateUser(updatedUser);
  };

  const totalEarned = posts.reduce((sum, post) => sum + post.rewardEarned, 0);
  const totalPosts = posts.length;
  const joinedCampaigns = campaigns.filter(c => c.participants.includes(user?.id || '')).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">Participant Dashboard</h1>
            </div>
            <Button variant="outline" onClick={logout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Wallet Card */}
          <div className="lg:col-span-1">
            <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Earnings</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowBalance(!showBalance)}
                    className="text-white hover:bg-white/20"
                  >
                    {showBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-4">
                  {showBalance ? `${balance.toLocaleString()} AVAX` : '•••••• AVAX'}
                </div>
                <div className="space-y-2">
                  <div className="text-sm opacity-90">Total Earned: {totalEarned.toLocaleString()} AVAX</div>
                  <div className="text-sm opacity-90">Wallet Address:</div>
                  <div className="flex items-center space-x-2 bg-white/10 rounded-lg p-2">
                    <code className="text-xs flex-1 truncate">
                      {user?.walletAddress}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCopyAddress}
                      className="text-white hover:bg-white/20 p-1"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full" 
                  onClick={() => setShowCreatePost(true)}
                >
                  <Twitter className="h-4 w-4 mr-2" />
                  Create Post
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <TrendingUp className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Posts Created</p>
                      <p className="text-2xl font-semibold">{totalPosts}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Users className="h-6 w-6 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Joined Campaigns</p>
                      <p className="text-2xl font-semibold">{joinedCampaigns}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <DollarSign className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Earned</p>
                      <p className="text-2xl font-semibold">{totalEarned.toLocaleString()} AVAX</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Available Campaigns */}
            <Card>
              <CardHeader>
                <CardTitle>Available Campaigns</CardTitle>
                <CardDescription>Join campaigns to start earning rewards</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {campaigns.map((campaign) => {
                    const isJoined = campaign.participants.includes(user?.id || '');
                    return (
                      <div key={campaign.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="font-semibold">{campaign.title}</h3>
                            <p className="text-sm text-gray-600 mt-1">{campaign.description}</p>
                            <div className="flex space-x-4 mt-2 text-sm text-gray-500">
                              <span>Budget: {campaign.budget} AVAX</span>
                              <span>Reward: {campaign.rewardPerReach} AVAX/reach</span>
                              <span>Participants: {campaign.participants.length}</span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end space-y-2">
                            <div className={`px-2 py-1 rounded-full text-xs ${
                              isJoined 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {isJoined ? 'Joined' : 'Available'}
                            </div>
                            {!isJoined && (
                              <Button
                                size="sm"
                                onClick={() => handleJoinCampaign(campaign.id)}
                              >
                                Join
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* My Posts */}
            <Card>
              <CardHeader>
                <CardTitle>My Posts</CardTitle>
                <CardDescription>Track your social media performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {posts.map((post) => {
                    const campaign = campaigns.find(c => c.id === post.campaignId);
                    return (
                      <div key={post.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h3 className="font-semibold">{campaign?.title}</h3>
                              <a 
                                href={post.twitterUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-blue-500 hover:text-blue-700"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </div>
                            <div className="grid grid-cols-3 gap-4 text-sm">
                              <div>
                                <span className="text-gray-500">Likes:</span>
                                <span className="ml-1 font-medium">{post.likes}</span>
                              </div>
                              <div>
                                <span className="text-gray-500">Reach:</span>
                                <span className="ml-1 font-medium">{post.reach.toLocaleString()}</span>
                              </div>
                              <div>
                                <span className="text-gray-500">Earned:</span>
                                <span className="ml-1 font-medium text-green-600">{post.rewardEarned} AVAX</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`px-2 py-1 rounded-full text-xs ${
                              post.status === 'verified' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {post.status}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(post.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Your latest earnings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {transactions.slice(0, 5).map((tx) => (
                    <div key={tx.id} className="flex justify-between items-center py-2 border-b">
                      <div>
                        <p className="font-medium capitalize">{tx.type}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(tx.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-600">
                          +{tx.amount} AVAX
                        </p>
                        <p className="text-xs text-gray-500 truncate max-w-24">
                          {tx.hash.slice(0, 8)}...
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Create Post Modal */}
      {showCreatePost && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Create New Post</CardTitle>
              <CardDescription>Share your campaign post and earn rewards</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="campaign">Select Campaign</Label>
                <select
                  id="campaign"
                  className="w-full p-2 border rounded-md"
                  value={selectedCampaign}
                  onChange={(e) => setSelectedCampaign(e.target.value)}
                >
                  <option value="">Choose a campaign</option>
                  {campaigns
                    .filter(c => c.participants.includes(user?.id || ''))
                    .map(campaign => (
                      <option key={campaign.id} value={campaign.id}>
                        {campaign.title}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <Label htmlFor="twitterUrl">Twitter Post URL</Label>
                <Input
                  id="twitterUrl"
                  value={postForm.twitterUrl}
                  onChange={(e) => setPostForm({...postForm, twitterUrl: e.target.value})}
                  placeholder="https://twitter.com/username/status/..."
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setShowCreatePost(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreatePost}
                  disabled={!selectedCampaign || !postForm.twitterUrl}
                  className="flex-1"
                >
                  Create Post
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ParticipantDashboard;
