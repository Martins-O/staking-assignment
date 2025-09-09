'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import { StakingInterface } from '../components/StakingInterface';
import { TransactionHistory } from '../components/TransactionHistory';
import { NotificationSystem } from '../components/NotificationSystem';
import { DepositedTokens } from '../components/DepositedTokens';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-br from-blue-200/30 to-purple-200/30 rounded-full blur-xl"></div>
        <div className="absolute top-1/3 right-20 w-24 h-24 bg-gradient-to-br from-cyan-200/30 to-blue-200/30 rounded-full blur-lg"></div>
        <div className="absolute bottom-20 left-1/3 w-40 h-40 bg-gradient-to-br from-indigo-200/20 to-purple-200/20 rounded-full blur-2xl"></div>
        <div className="absolute bottom-10 right-10 w-28 h-28 bg-gradient-to-br from-pink-200/30 to-purple-200/30 rounded-full blur-xl"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row justify-between items-center mb-12 p-6 bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl">
          <div className="text-center sm:text-left mb-4 sm:mb-0">
            <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-2xl shadow-lg">
                🏦
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                StakeVault
              </h1>
            </div>
            <p className="text-gray-600 text-lg sm:text-xl font-medium">
              Your magical treasure chest for growing tokens! ✨
            </p>
          </div>
          <div className="scale-110 hover:scale-125 transition-transform duration-200">
            <ConnectButton />
          </div>
        </header>

        {/* Main Content */}
        <StakingInterface />
        
        {/* Transaction History Button */}
        <TransactionHistory />
        
        {/* Notification System */}
        <NotificationSystem />
        
        {/* Floating Deposited Tokens */}
        <DepositedTokens />
      </div>
    </div>
  );
}
