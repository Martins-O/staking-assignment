'use client';

import { useReadContract, useAccount } from 'wagmi';
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI } from '../lib/web3';
import { formatEther } from 'viem';

export function DepositedTokens() {
  const { address } = useAccount();

  // Get user details
  const { data: userDetails } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'getUserDetails',
    args: address ? [address] : undefined,
    query: { 
      enabled: !!address && CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000',
      refetchInterval: 10000 // Refresh every 10 seconds
    }
  });

  if (!address || !userDetails) return null;

  const { stakedAmount, pendingRewards } = userDetails;
  const stakedAmountNum = Number(formatEther(stakedAmount));
  const rewardsNum = Number(formatEther(pendingRewards));

  if (stakedAmountNum === 0) return null;

  return (
    <div className="fixed top-20 left-4 z-40">
      <div className="bg-gradient-to-br from-green-500 to-emerald-500 text-white rounded-2xl shadow-xl p-4 max-w-xs transform hover:scale-105 transition-all duration-200">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            🏦
          </div>
          <div className="font-bold text-sm">Your Deposit</div>
        </div>
        
        <div className="space-y-2">
          <div>
            <div className="text-2xl font-bold">{stakedAmountNum.toFixed(4)}</div>
            <div className="text-green-100 text-xs">tokens deposited</div>
          </div>
          
          {rewardsNum > 0 && (
            <div className="pt-2 border-t border-green-400/30">
              <div className="text-lg font-semibold">+{rewardsNum.toFixed(6)}</div>
              <div className="text-green-100 text-xs">rewards earned</div>
            </div>
          )}
        </div>

        {/* Pulse animation for active deposits */}
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-pulse"></div>
      </div>
    </div>
  );
}