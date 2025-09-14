import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useAuth } from '../contexts/AuthContext';
import { 
  Wallet, 
  Plus, 
  Users, 
  TrendingUp, 
  DollarSign, 
  LogOut,
  Copy,
  Check,
  Eye,
  EyeOff
} from 'lucide-react';
import { 
  getCampaigns, 
  getTransactionsByUser, 
  createCampaign
} from '../lib/storage';
import { updateUser } from '../lib/userStorage';

// Using inline type definition to avoid import issues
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

const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [balance, setBalance] = useState(user?.balance || 0);
  const [showBalance, setShowBalance] = useState(false);
  const [copied, setCopied] = useState(false);
  const [campaigns, setCampaigns] = useState(getCampaigns());
  const [transactions, setTransactions] = useState(getTransactionsByUser(user?.id || ''));
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  
  // Campaign form state
  const [campaignForm, setCampaignForm] = useState({
    title: '',
    description: '',
    budget: '',
    reachLimit: '',
    rewardPerReach: ''
  });

  useEffect(() => {
    if (user) {
      setBalance(user.balance);
      setCampaigns(getCampaigns());
      setTransactions(getTransactionsByUser(user.id));
    }
  }, [user]);

  const handleCopyAddress = () => {
    if (user?.walletAddress) {
      navigator.clipboard.writeText(user.walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCreateCampaign = () => {
    if (!user) return;

    const newCampaign: Campaign = {
      id: `campaign-${Date.now()}`,
      title: campaignForm.title,
      description: campaignForm.description,
      adminId: user.id,
      budget: parseFloat(campaignForm.budget),
      reachLimit: parseInt(campaignForm.reachLimit),
      rewardPerReach: parseFloat(campaignForm.rewardPerReach),
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      participants: [],
      status: 'active'
    };

    createCampaign(newCampaign);
    setCampaigns(getCampaigns());
    setShowCreateCampaign(false);
    setCampaignForm({ title: '', description: '', budget: '', reachLimit: '', rewardPerReach: '' });
  };

  const handleBalanceChange = (newBalance: number) => {
    setBalance(newBalance);
    if (user) {
      const updatedUser = { ...user, balance: newBalance };
      updateUser(updatedUser);
    }
  };

  const totalSpent = campaigns.reduce((sum, campaign) => sum + campaign.budget, 0);
  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
  const totalParticipants = campaigns.reduce((sum, campaign) => sum + campaign.participants.length, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Wallet className="h-6 w-6 text-blue-600" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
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
            <Card className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Wallet Balance</span>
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
                  onClick={() => setShowCreateCampaign(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Campaign
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => {
                    const newBalance = parseFloat(prompt('Enter new balance:') || '0');
                    if (!isNaN(newBalance)) {
                      handleBalanceChange(newBalance);
                    }
                  }}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Update Balance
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
                    <div className="p-2 bg-green-100 rounded-lg">
                      <TrendingUp className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Active Campaigns</p>
                      <p className="text-2xl font-semibold">{activeCampaigns}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Users className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Participants</p>
                      <p className="text-2xl font-semibold">{totalParticipants}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <DollarSign className="h-6 w-6 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Spent</p>
                      <p className="text-2xl font-semibold">{totalSpent.toLocaleString()} AVAX</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Campaigns List */}
            <Card>
              <CardHeader>
                <CardTitle>Campaigns</CardTitle>
                <CardDescription>Manage your social media campaigns</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {campaigns.map((campaign) => (
                    <div key={campaign.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">{campaign.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{campaign.description}</p>
                          <div className="flex space-x-4 mt-2 text-sm text-gray-500">
                            <span>Budget: {campaign.budget} AVAX</span>
                            <span>Reach Limit: {campaign.reachLimit}</span>
                            <span>Participants: {campaign.participants.length}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`px-2 py-1 rounded-full text-xs ${
                            campaign.status === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {campaign.status}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Your latest wallet transactions</CardDescription>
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
                        <p className={`font-semibold ${
                          tx.type === 'reward' ? 'text-green-600' : 'text-gray-900'
                        }`}>
                          {tx.type === 'reward' ? '+' : ''}{tx.amount} AVAX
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

      {/* Create Campaign Modal */}
      {showCreateCampaign && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Create New Campaign</CardTitle>
              <CardDescription>Set up a new social media campaign</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Campaign Title</Label>
                <Input
                  id="title"
                  value={campaignForm.title}
                  onChange={(e) => setCampaignForm({...campaignForm, title: e.target.value})}
                  placeholder="Enter campaign title"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={campaignForm.description}
                  onChange={(e) => setCampaignForm({...campaignForm, description: e.target.value})}
                  placeholder="Enter campaign description"
                />
              </div>
              <div>
                <Label htmlFor="budget">Budget (AVAX)</Label>
                <Input
                  id="budget"
                  type="number"
                  value={campaignForm.budget}
                  onChange={(e) => setCampaignForm({...campaignForm, budget: e.target.value})}
                  placeholder="Enter budget amount"
                />
              </div>
              <div>
                <Label htmlFor="reachLimit">Reach Limit</Label>
                <Input
                  id="reachLimit"
                  type="number"
                  value={campaignForm.reachLimit}
                  onChange={(e) => setCampaignForm({...campaignForm, reachLimit: e.target.value})}
                  placeholder="Enter reach limit"
                />
              </div>
              <div>
                <Label htmlFor="rewardPerReach">Reward per Reach (AVAX)</Label>
                <Input
                  id="rewardPerReach"
                  type="number"
                  step="0.1"
                  value={campaignForm.rewardPerReach}
                  onChange={(e) => setCampaignForm({...campaignForm, rewardPerReach: e.target.value})}
                  placeholder="Enter reward per reach"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setShowCreateCampaign(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateCampaign}
                  className="flex-1"
                >
                  Create Campaign
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
