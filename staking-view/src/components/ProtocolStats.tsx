'use client';

import { useReadContract } from 'wagmi';
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI } from '../lib/web3';
import { formatEther } from 'viem';

export function ProtocolStats() {
  const contractEnabled = CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000';

  // Get total staked
  const { data: totalStaked } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'totalStaked',
    query: { enabled: contractEnabled }
  });

  // Get current reward rate (APR)
  const { data: currentRewardRate } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'currentRewardRate',
    query: { enabled: contractEnabled }
  });




  // Get emergency penalty
  const { data: emergencyWithdrawPenalty } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'emergencyWithdrawPenalty',
    query: { enabled: contractEnabled }
  });

  // Get total rewards available
  const { data: totalRewards } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'getTotalRewards',
    query: { enabled: contractEnabled }
  });


  // Calculate utilization rate
  const utilizationRate = totalStaked && totalRewards ? 
    (Number(formatEther(totalStaked)) / (Number(formatEther(totalStaked)) + Number(formatEther(totalRewards)))) * 100 : 0;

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
              <span className="text-yellow-700 font-bold">Current APR</span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                {currentRewardRate ? `${currentRewardRate.toString()}%` : '...'}
              </div>
              <div className="text-yellow-600 text-sm font-medium">annual yield</div>
            </div>
          </div>
        </div>


        {/* Total Rewards Available */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl border border-purple-200/50 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-lg shadow-md">
                🎁
              </div>
              <span className="text-purple-700 font-bold">Rewards Pool</span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {totalRewards ? Number(formatEther(totalRewards)).toFixed(2) : '...'}
              </div>
              <div className="text-purple-600 text-sm font-medium">tokens available</div>
            </div>
          </div>
        </div>

        {/* Protocol Parameters Grid */}
        <div className="grid grid-cols-1 gap-4">

          {/* Emergency Penalty */}
          <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-2xl border border-red-200/50 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center text-sm shadow-md">
                ⚠️
              </div>
              <span className="text-red-700 font-semibold text-sm">Early Exit Penalty</span>
            </div>
            <div className="text-xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
              {emergencyWithdrawPenalty ? `${emergencyWithdrawPenalty.toString()}%` : '...'}
            </div>
          </div>


        </div>

        {/* Utilization Meter */}
        <div className="bg-gradient-to-br from-gray-50 to-slate-50 p-6 rounded-2xl border border-gray-200/50 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-gray-500 to-slate-500 rounded-xl flex items-center justify-center text-lg shadow-md">
              📊
            </div>
            <span className="text-gray-700 font-bold">Pool Utilization</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Staked</span>
              <span>{utilizationRate.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(utilizationRate, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-gradient-to-br from-cyan-50 to-blue-50 p-6 rounded-2xl border border-cyan-200/50 shadow-sm">
          <div className="text-center">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center text-lg shadow-md mx-auto mb-4">
              💡
            </div>
            <p className="text-cyan-700 font-medium leading-relaxed">
              APR decreases as more tokens are staked. Early unstaking incurs a penalty. 
              Rewards are calculated per minute for maximum precision! 🌱✨
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}