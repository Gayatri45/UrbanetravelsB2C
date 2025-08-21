'use client'

import { BsCurrencyDollar } from 'react-icons/bs';
import {
  Mail,
  Phone,
  Building,
  Code,
  DollarSign,
  Shield,
  Banknote,
  Wallet,
  BadgeDollarSign,
  TrendingUp,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { API_URL } from '../../api/api';
import { useNavigate, useLocation } from 'react-router-dom';

const UploadAmount = () => {
  const [userInfo, setUserInfo] = useState({});
  const [amount, setAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const agentInfo = JSON.parse(localStorage.getItem('agentInfo') || '{}');
  const authToken = localStorage.getItem('authToken');
  const agentUniqueKey = agentInfo.agentUniqueKey;
  const agentId = agentInfo.agentId;
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = !!authToken && !!agentUniqueKey;

  useEffect(() => {
    const fetchData = async () => {
      if (!isAuthenticated) {
        toast.error('Please sign in to upload amount.');
        navigate('/login', { state: { from: location } });
        return;
      }

      setIsLoading(true);
      try {
        const userResponse = await axios.get(`${API_URL}/api/agents/api/profile`, {
          headers: {
            Authorization: `Bearer ${authToken}`,
            'x-agent-unique-key': agentUniqueKey,
          },
        });
        setUserInfo(userResponse.data.agent);

        const amountResponse = await axios.get(`${API_URL}/api/agents/amount/${agentId}`, {
          headers: {
            Authorization: `Bearer ${authToken}`,
            'x-agent-unique-key': agentUniqueKey,
          },
        });
        console.log('UploadAmount Amount Response:', amountResponse.data);
        setCurrentAmount(amountResponse.data.agent.amount || 0);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error(error.response?.data?.message || 'Failed to load data');
        if (error.response?.status === 401) {
          navigate('/login', { state: { from: location } });
        }
        setCurrentAmount(0);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [agentId, authToken, agentUniqueKey, isAuthenticated, navigate, location]);

  const handleAmountChange = (e) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && (value === '' || Number.parseInt(value) <= 10000000)) {
      setAmount(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to upload amount.');
      navigate('/login', { state: { from: location } });
      return;
    }

    const amountToAdd = Number.parseInt(amount);
    if (!amount || amountToAdd <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    const newTotal = (currentAmount || 0) + amountToAdd;
    if (newTotal > 10000000) {
      toast.error('Total amount cannot exceed 1 crore (10,000,000 INR)');
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/api/agents/amount`,
        {
          agentId,
          amount: amountToAdd,
        },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            'x-agent-unique-key': agentUniqueKey,
          },
        }
      );
      setCurrentAmount(response.data.agent.amount || 0);
      setAmount('');
      toast.success('Amount added successfully!');
    } catch (error) {
      console.error('Error adding amount:', error);
      toast.error(error.response?.data?.message || 'Failed to add amount');
      if (error.response?.status === 401) {
        navigate('/login', { state: { from: location } });
      }
    }
  };

  const formatGoldCoins = (value) => {
    if (value === null) return 'Loading...';
    return `${value >= 10000000 ? '🔒 ' : '💰 '}${value.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} INR`;
  };

  const getBalanceStatus = () => {
    if (currentAmount === null) return { icon: TrendingUp, color: 'text-orange-400', bg: 'bg-orange-50' };
    if (currentAmount >= 10000000) return { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50' };
    if (currentAmount >= 5000000) return { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50' };
    return { icon: TrendingUp, color: 'text-orange-400', bg: 'bg-orange-50' };
  };

  const balanceStatus = getBalanceStatus();

  return (
    <div className="min-h-screen bg-white p-4 md:p-6">
      <Toaster position="top-right" />
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center mb-6">
          <div className="p-3 bg-gray-100 rounded-lg text-orange-400 shadow-md mr-4 transition-transform hover:scale-105">
            <BsCurrencyDollar size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Upload Amount</h1>
            <p className="text-gray-600 mt-1 text-sm">Manage your wallet balance with secure transactions</p>
          </div>
        </div>

        <div className="bg-gray-100 rounded-lg shadow-md border border-gray-200 mb-6 overflow-hidden">
          <div className="p-3 flex items-center justify-between">
            <div className="flex items-center">
              <Wallet className="h-5 w-5 text-orange-400 mr-2" />
              <div>
                <h3 className="text-base font-semibold text-gray-800">Current Balance</h3>
                <p className="text-xs text-gray-600">Available wallet funds</p>
              </div>
            </div>
            <div className="text-lg font-bold text-gray-800">
              {isLoading ? 'Loading...' : formatGoldCoins(currentAmount)}
            </div>
            <div className={`p-1.5 rounded-lg ${balanceStatus.bg}`}>
              <balanceStatus.icon className={`h-4 w-4 ${balanceStatus.color}`} />
            </div>
          </div>
          {currentAmount >= 10000000 && (
            <div className="px-3 pb-3 flex items-center text-red-500 text-xs">
              <AlertCircle className="h-3 w-3 mr-1" />
              <span>Maximum limit reached</span>
            </div>
          )}
        </div>

        <div className="bg-gray-100 rounded-lg shadow-md border border-gray-200 overflow-hidden">
          <div className="p-3 bg-gray-200">
            <div className="flex items-center">
              <Shield className="h-4 w-4 text-orange-400 mr-2" />
              <div>
                <h3 className="text-base font-semibold text-gray-800">Payment Information</h3>
                <p className="text-gray-600 text-xs mt-1">Secure payment processing</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 flex items-center">
                  <Building className="h-3 w-3 text-orange-400 mr-1.5" />
                  Agency Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
                    <Building className="h-3 w-3 text-orange-400" />
                  </div>
                  <input
                    type="text"
                    value={userInfo.orgName || ''}
                    readOnly
                    className="w-full rounded-lg border border-gray-300 bg-white py-1.5 pl-9 pr-2 text-xs text-gray-800 focus:border-orange-400 focus:ring-2 focus:ring-orange-300/50 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 flex items-center">
                  <Code className="h-3 w-3 text-orange-400 mr-1.5" />
                  Agency Code
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
                    <Code className="h-3 w-3 text-orange-400" />
                  </div>
                  <input
                    type="text"
                    value={userInfo.username || ''}
                    readOnly
                    className="w-full rounded-lg border border-gray-300 bg-white py-1.5 pl-9 pr-2 text-xs text-gray-800 focus:border-orange-400 focus:ring-2 focus:ring-orange-300/50 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 flex items-center">
                  <Mail className="h-3 w-3 text-orange-400 mr-1.5" />
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
                    <Mail className="h-3 w-3 text-orange-400" />
                  </div>
                  <input
                    type="email"
                    value={userInfo.email || ''}
                    readOnly
                    className="w-full rounded-lg border border-gray-300 bg-white py-1.5 pl-9 pr-2 text-xs text-gray-800 focus:border-orange-400 focus:ring-2 focus:ring-orange-300/50 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 flex items-center">
                  <Phone className="h-3 w-3 text-orange-400 mr-1.5" />
                  Contact Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
                    <Phone className="h-3 w-3 text-orange-400" />
                  </div>
                  <input
                    type="text"
                    value={userInfo.phoneNo || ''}
                    readOnly
                    className="w-full rounded-lg border border-gray-300 bg-white py-1.5 pl-9 pr-2 text-xs text-gray-800 focus:border-orange-400 focus:ring-2 focus:ring-orange-300/50 transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            <div className="mb-4">
              <label className="text-xs font-semibold text-gray-600 flex items-center mb-1.5">
                <BadgeDollarSign className="h-3 w-3 text-orange-400 mr-1.5" />
                Amount to Upload
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
                  <DollarSign className="h-4 w-4 text-orange-400" />
                </div>
                <input
                  type="number"
                  value={amount}
                  onChange={handleAmountChange}
                  placeholder="Enter Amount in INR"
                  className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-2 text-sm text-gray-800 focus:border-orange-400 focus:ring-2 focus:ring-orange-300/50 transition-all duration-200"
                  step="1"
                  min="0"
                  max="10000000"
                />
              </div>
              <p className="text-xs text-gray-600 mt-1.5">Maximum limit: ₹10,00,00,000 (1 Crore)</p>
            </div>

            <button
              type="submit"
              className="w-full md:w-auto flex items-center justify-center rounded-lg bg-orange-300 py-2 px-5 font-semibold text-gray-800 hover:bg-orange-400 focus:ring-2 focus:ring-orange-300/50 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={currentAmount >= 10000000}
            >
              <Banknote className="h-4 w-4 text-orange-400 mr-1.5" />
              Add to Wallet
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UploadAmount;