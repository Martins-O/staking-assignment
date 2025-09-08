'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { UserStats } from './UserStats';
import { ProtocolStats } from './ProtocolStats';
import { StakeForm } from './StakeForm';
import { WithdrawForm } from './WithdrawForm';
import { ClaimRewards } from './ClaimRewards';
import { EmergencyWithdraw } from './EmergencyWithdraw';
import { CONTRACT_ADDRESS } from '../lib/web3';

export function StakingInterface() {
  const { address, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<'stake' | 'withdraw' | 'claim' | 'emergency'>('stake');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="text-center py-20">
        <div className="text-4xl mb-4">⏳</div>
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-12 text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-orange-400 to-red-500 rounded-3xl flex items-center justify-center text-4xl shadow-lg mx-auto mb-6">
          ⚙️
        </div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-4">
          Configuration Needed!
        </h2>
        <p className="text-gray-600 text-xl mb-6 max-w-md mx-auto">
          The staking contract address needs to be configured.
        </p>
        <div className="bg-gradient-to-br from-orange-50 to-red-50 p-6 rounded-2xl border border-orange-200/50 max-w-lg mx-auto backdrop-blur-sm">
          <p className="text-orange-800 text-sm leading-relaxed">
            <strong className="text-orange-900">Setup Instructions:</strong><br/>
            1. Deploy your staking contract to Sepolia<br/>
            2. Add the contract address to <code className="bg-orange-200/50 px-2 py-1 rounded font-mono text-xs">.env.local</code><br/>
            3. Get a WalletConnect project ID from <a href="https://cloud.walletconnect.com/" target="_blank" className="underline hover:text-orange-600 transition-colors">cloud.walletconnect.com</a>
          </p>
        </div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-12 text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-500 rounded-3xl flex items-center justify-center text-4xl shadow-lg mx-auto mb-6 animate-pulse">
          🔌
        </div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          Connect Your Wallet!
        </h2>
        <p className="text-gray-600 text-xl max-w-md mx-auto">
          Click the "Connect Wallet" button above to start your staking journey! ✨
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Section */}
      <div className="grid lg:grid-cols-2 gap-6">
        <UserStats address={address!} />
        <ProtocolStats />
      </div>

      {/* Action Tabs */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8">
        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-3 mb-8 bg-gradient-to-r from-gray-50 to-gray-100 p-3 rounded-2xl border border-gray-200/50">
          <button
            onClick={() => setActiveTab('stake')}
            className={`flex-1 min-w-28 px-6 py-4 rounded-xl font-bold text-sm transition-all duration-200 transform hover:scale-105 ${
              activeTab === 'stake'
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/25'
                : 'text-gray-600 hover:bg-white/80 hover:shadow-md hover:text-gray-800'
            }`}
          >
            🏦 Deposit
          </button>
          <button
            onClick={() => setActiveTab('withdraw')}
            className={`flex-1 min-w-28 px-6 py-4 rounded-xl font-bold text-sm transition-all duration-200 transform hover:scale-105 ${
              activeTab === 'withdraw'
                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25'
                : 'text-gray-600 hover:bg-white/80 hover:shadow-md hover:text-gray-800'
            }`}
          >
            💸 Withdraw
          </button>
          <button
            onClick={() => setActiveTab('claim')}
            className={`flex-1 min-w-28 px-6 py-4 rounded-xl font-bold text-sm transition-all duration-200 transform hover:scale-105 ${
              activeTab === 'claim'
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25'
                : 'text-gray-600 hover:bg-white/80 hover:shadow-md hover:text-gray-800'
            }`}
          >
            🎁 Rewards
          </button>
          <button
            onClick={() => setActiveTab('emergency')}
            className={`flex-1 min-w-28 px-6 py-4 rounded-xl font-bold text-sm transition-all duration-200 transform hover:scale-105 ${
              activeTab === 'emergency'
                ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg shadow-red-500/25'
                : 'text-gray-600 hover:bg-white/80 hover:shadow-md hover:text-gray-800'
            }`}
          >
            🚨 Emergency
          </button>
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {activeTab === 'stake' && <StakeForm />}
          {activeTab === 'withdraw' && <WithdrawForm />}
          {activeTab === 'claim' && <ClaimRewards />}
          {activeTab === 'emergency' && <EmergencyWithdraw />}
        </div>
      </div>
    </div>
  );
}