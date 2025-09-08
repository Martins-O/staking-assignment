'use client';

import { useReadContract } from 'wagmi';
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI } from '../lib/web3';
import { formatEther } from 'viem';

export function ProtocolStats() {
  // Get total staked
  const { data: totalStaked } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'totalStaked',
    query: { 
      enabled: CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000' 
    }
  });

  // Get current reward rate (APR)
  const { data: currentRewardRate } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'currentRewardRate',
    query: { 
      enabled: CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000' 
    }
  });

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg">
          🏛️
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Global Stats
        </h2>
      </div>
      
      <div className="space-y-5">
        {/* Total Staked */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-200/50 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center text-lg shadow-md">
                💎
              </div>
              <span className="text-blue-700 font-bold">Total Deposited</span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                {totalStaked ? Number(formatEther(totalStaked)).toFixed(2) : '...'}
              </div>
              <div className="text-blue-600 text-sm font-medium">tokens</div>
            </div>
          </div>
        </div>

        {/* Current APR */}
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-2xl border border-yellow-200/50 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center text-lg shadow-md">
                📈
              </div>
              <span className="text-yellow-700 font-bold">Interest Rate</span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                {currentRewardRate ? `${currentRewardRate.toString()}%` : '...'}
              </div>
              <div className="text-yellow-600 text-sm font-medium">per year</div>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-gradient-to-br from-gray-50 to-slate-50 p-6 rounded-2xl border border-gray-200/50 shadow-sm">
          <div className="text-center">
            <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-slate-500 rounded-xl flex items-center justify-center text-lg shadow-md mx-auto mb-4">
              ℹ️
            </div>
            <p className="text-gray-700 font-medium leading-relaxed">
              More deposits = lower interest rate for everyone.
              But your tokens keep growing every minute! 🌱✨
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}