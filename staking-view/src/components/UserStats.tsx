'use client';

import { useState, useEffect } from 'react';
import { useReadContract } from 'wagmi';
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI } from '../lib/web3';
import { formatEther } from 'viem';
import { formatTokenAmount, formatTimeRemaining, statusIndicators } from '../lib/uiUtils';
import { useUserStats } from '../lib/useSubgraph';

interface UserStatsProps {
  address: string;
}

export function UserStats({ address }: UserStatsProps) {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Get user details from subgraph (primary source)
  const { data: subgraphData, loading: subgraphLoading } = useUserStats(address);
  
  // Fallback to contract read for real-time data when needed
  const { data: userDetails } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'getUserDetails',
    args: [address as `0x${string}`],
    query: { 
      enabled: !!address && CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000' 
    }
  });

  // Use subgraph data when available, fallback to contract data
  const userData = subgraphData?.user;
  const isLoading = subgraphLoading || (!userData && !userDetails);

  // Format time remaining with accessibility
  useEffect(() => {
    if (!userDetails) return;

    const unlockTime = Number(userDetails.timeUntilUnlock);

    if (unlockTime === 0) {
      setTimeLeft('Available now');
      return;
    }

    const updateTimer = () => {
      setTimeLeft(formatTimeRemaining(unlockTime));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [userDetails]);

  if (!isMounted || isLoading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8" aria-busy="true">
        <div className="flex items-center gap-3 mb-6">
          <div 
            className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg"
            aria-hidden="true"
          >
            👤
          </div>
          <h2 className="text-2xl font-bold text-gray-800">
            Your Staking Summary
          </h2>
        </div>
        <div className="space-y-4" aria-label="Loading user statistics">
          <div className="h-8 bg-gray-200 rounded-2xl animate-pulse"></div>
          <div className="h-8 bg-gray-200 rounded-2xl animate-pulse"></div>
          <div className="h-8 bg-gray-200 rounded-2xl animate-pulse"></div>
        </div>
        <span className="sr-only">Loading your staking information...</span>
      </div>
    );
  }

  // Get display values from subgraph data or fallback to contract data
  const stakedAmount = userData ? BigInt(userData.stakedAmount) : userDetails?.stakedAmount || BigInt(0);
  const pendingRewards = userData ? BigInt(userData.pendingRewards) : userDetails?.pendingRewards || BigInt(0);
  const canWithdraw = userDetails ? userDetails.canWithdraw : false;

  return (
    <section 
      className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8"
      aria-labelledby="user-stats-title"
    >
      <div className="flex items-center gap-3 mb-6">
        <div 
          className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg"
          aria-hidden="true"
        >
          👤
        </div>
        <h2 id="user-stats-title" className="text-2xl font-bold text-gray-800">
          Your Staking Summary
        </h2>
      </div>
      
      <div className="space-y-5">
        {/* Staked Amount */}
        <div className="bg-green-50 border border-green-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden="true">💰</span>
              <span className="text-green-700 font-bold">Staked Tokens</span>
            </div>
            <div className="text-right">
              <div 
                className="text-2xl font-bold text-green-800"
                aria-label={`${formatTokenAmount(formatEther(stakedAmount))} staked`}
              >
                {formatTokenAmount(formatEther(stakedAmount))}
              </div>
            </div>
          </div>
        </div>

        {/* Pending Rewards */}
        <div className="bg-purple-50 border border-purple-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden="true">🎁</span>
              <span className="text-purple-700 font-bold">Pending Rewards</span>
            </div>
            <div className="text-right">
              <div 
                className="text-2xl font-bold text-purple-800"
                aria-label={`${formatTokenAmount(formatEther(pendingRewards), { decimals: 6 })} rewards earned`}
              >
                {formatTokenAmount(formatEther(pendingRewards), { decimals: 6 })}
              </div>
            </div>
          </div>
        </div>

        {/* Time Until Unlock */}
        <div className="bg-blue-50 border border-blue-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden="true">⏰</span>
              <span className="text-blue-700 font-bold">Unlock Status</span>
            </div>
            <div className="text-right">
              <div 
                className={`text-xl font-bold ${canWithdraw ? 'text-green-600' : 'text-blue-800'}`}
                aria-label={canWithdraw ? 'Tokens are available for withdrawal' : `Tokens locked for ${timeLeft}`}
              >
                {timeLeft || 'Calculating...'}
              </div>
            </div>
          </div>
        </div>

        {/* Status */}
        {Number(stakedAmount) > 0 && (
          <div 
            className={`p-6 rounded-2xl border shadow-sm transition-all duration-200 ${
              canWithdraw 
                ? 'bg-green-50 border-green-200 hover:shadow-md' 
                : 'bg-yellow-50 border-yellow-200 hover:shadow-md'
            }`}
            role="status"
            aria-live="polite"
          >
            <div className="flex items-center justify-center gap-2">
              <span 
                className={`text-2xl ${canWithdraw ? 'text-green-600' : 'text-yellow-600'}`}
                aria-hidden="true"
              >
                {canWithdraw ? statusIndicators.success.emoji : statusIndicators.pending.emoji}
              </span>
              <span className={`font-bold text-lg ${
                canWithdraw ? 'text-green-700' : 'text-yellow-700'
              }`}>
                {canWithdraw ? 'Ready for withdrawal' : 'Earning rewards'}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}