'use client';

import { useState, useEffect } from 'react';
import { useReadContract } from 'wagmi';
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI } from '../lib/web3';
import { formatEther } from 'viem';

interface UserStatsProps {
  address: string;
}

export function UserStats({ address }: UserStatsProps) {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Get user details
  const { data: userDetails } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'getUserDetails',
    args: [address as `0x${string}`],
    query: { 
      enabled: !!address && CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000' 
    }
  });

  // Format time remaining
  useEffect(() => {
    if (!userDetails) return;

    const unlockTime = Number(userDetails.timeUntilUnlock);

    if (unlockTime === 0) {
      setTimeLeft('Ready to withdraw! ✅');
      return;
    }

    const updateTimer = () => {
      const days = Math.floor(unlockTime / (24 * 60 * 60));
      const hours = Math.floor((unlockTime % (24 * 60 * 60)) / (60 * 60));
      const minutes = Math.floor((unlockTime % (60 * 60)) / 60);
      const seconds = unlockTime % 60;

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      } else if (minutes > 0) {
        setTimeLeft(`${minutes}m ${seconds}s`);
      } else {
        setTimeLeft(`${seconds}s`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [userDetails]);

  if (!isMounted || !userDetails) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8 animate-pulse">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg">
            👤
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Your Treasure Vault
          </h2>
        </div>
        <div className="space-y-4">
          <div className="h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl"></div>
          <div className="h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl"></div>
          <div className="h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const { stakedAmount, pendingRewards, canWithdraw } = userDetails;

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg">
          👤
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Your Treasure Vault
        </h2>
      </div>
      
      <div className="space-y-5">
        {/* Staked Amount */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-200/50 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center text-lg shadow-md">
                💰
              </div>
              <span className="text-green-700 font-bold">Deposited Tokens</span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                {Number(formatEther(stakedAmount)).toFixed(4)}
              </div>
              <div className="text-green-600 text-sm font-medium">tokens</div>
            </div>
          </div>
        </div>

        {/* Pending Rewards */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl border border-purple-200/50 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-lg shadow-md">
                🎁
              </div>
              <span className="text-purple-700 font-bold">Rewards Earned</span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {Number(formatEther(pendingRewards)).toFixed(6)}
              </div>
              <div className="text-purple-600 text-sm font-medium">tokens</div>
            </div>
          </div>
        </div>

        {/* Time Until Unlock */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-2xl border border-blue-200/50 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-lg shadow-md">
                ⏰
              </div>
              <span className="text-blue-700 font-bold">Time Remaining</span>
            </div>
            <div className="text-right">
              <div className={`text-xl font-bold ${canWithdraw ? 'text-green-600' : 'bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent'}`}>
                {timeLeft || 'Calculating...'}
              </div>
            </div>
          </div>
        </div>

        {/* Status */}
        {Number(stakedAmount) > 0 && (
          <div className={`p-6 rounded-2xl border shadow-sm transition-all duration-200 ${
            canWithdraw 
              ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200/50 hover:shadow-md' 
              : 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200/50 hover:shadow-md'
          }`}>
            <div className="flex items-center justify-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg ${
                canWithdraw ? 'bg-green-500' : 'bg-yellow-500'
              }`}>
                {canWithdraw ? '✅' : '⏳'}
              </div>
              <span className={`font-bold text-lg ${
                canWithdraw ? 'text-green-700' : 'text-yellow-700'
              }`}>
                {canWithdraw ? 'Ready to withdraw!' : 'Tokens are growing safely!'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}