'use client';

import { useEffect } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useReadContract, useAccount } from 'wagmi';
import { formatEther } from 'viem';
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI } from '../lib/web3';
import { useQueryClient } from '@tanstack/react-query';
import { saveTransaction } from '../lib/transactionHistory';

export function ClaimRewards() {
  const { address } = useAccount();
  const queryClient = useQueryClient();
  
  const { writeContract, data: hash, isPending } = useWriteContract();
  
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  // Auto-refresh data after successful transaction
  useEffect(() => {
    if (isSuccess && hash) {
      queryClient.invalidateQueries();
      saveTransaction({
        hash,
        type: 'claim',
        timestamp: Date.now(),
        status: 'completed'
      });
    }
  }, [isSuccess, queryClient, hash]);

  // Get pending rewards
  const { data: pendingRewards } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'getPendingRewards',
    args: address ? [address] : undefined,
  });

  // Get user info to check if they have staked
  const { data: userInfo } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'userInfo',
    args: address ? [address] : undefined,
  });

  const handleClaimRewards = async () => {
    await writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: STAKING_CONTRACT_ABI,
      functionName: 'claimRewards',
    });
  };

  if (!userInfo) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">⏳</div>
        <p className="text-gray-500">Loading your rewards...</p>
      </div>
    );
  }

  const [stakedAmount] = userInfo;
  const stakedAmountNum = Number(formatEther(stakedAmount));
  const rewardsNum = pendingRewards ? Number(formatEther(pendingRewards)) : 0;

  if (stakedAmountNum === 0) {
    return (
      <div className="text-center space-y-4">
        <div className="text-6xl mb-4">🎁</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">No Rewards Yet</h3>
        <p className="text-gray-600 mb-4">
          You need to put money in the bank first to start earning rewards!
        </p>
        
        <div className="bg-blue-50 p-6 rounded-xl border border-blue-200 max-w-md mx-auto">
          <div className="text-blue-700 text-center">
            <div className="text-2xl mb-2">🏦</div>
            <p className="text-sm">
              <strong>How rewards work:</strong> When you put money in the bank, 
              you automatically start earning rewards every minute! It's like the bank 
              giving you extra money for keeping your tokens safe. 📈
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (rewardsNum === 0) {
    return (
      <div className="text-center space-y-4">
        <div className="text-6xl mb-4">⏳</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Rewards are Growing!</h3>
        <p className="text-gray-600 mb-4">
          Your money is in the bank and earning rewards every minute. 
          Check back soon to see your rewards grow!
        </p>
        
        <div className="bg-green-50 p-6 rounded-xl border border-green-200 max-w-md mx-auto">
          <div className="text-green-700 text-center">
            <div className="text-2xl mb-2">💰</div>
            <div className="text-sm mb-2">Money in Bank:</div>
            <div className="text-xl font-bold">{stakedAmountNum.toFixed(4)} tokens</div>
          </div>
        </div>

        <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 max-w-md mx-auto">
          <p className="text-yellow-700 text-sm">
            💡 <strong>Tip:</strong> Rewards grow every minute automatically! 
            The longer you keep your money in the bank, the more rewards you'll earn! 🕐
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="text-6xl mb-4">🎁</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Claim Your Rewards!</h3>
        <p className="text-gray-600">
          Congratulations! The bank has given you bonus tokens as a reward!
        </p>
      </div>

      {/* Rewards Display */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl border-2 border-purple-200">
        <div className="text-center">
          <div className="text-purple-600 mb-2 flex justify-center items-center space-x-2">
            <span className="text-2xl">🎉</span>
            <span className="text-sm font-semibold">Your Rewards</span>
            <span className="text-2xl">🎉</span>
          </div>
          <div className="text-4xl font-bold text-purple-800 mb-2">
            {rewardsNum.toFixed(6)} tokens
          </div>
          <div className="text-sm text-purple-600">
            These are bonus tokens the bank is giving you!
          </div>
        </div>
      </div>

      {/* Your Staked Amount */}
      <div className="bg-green-50 p-4 rounded-xl border border-green-100">
        <div className="text-center">
          <div className="text-sm text-green-600 mb-1">Money Still in Bank</div>
          <div className="text-xl font-bold text-green-800">
            {stakedAmountNum.toFixed(4)} tokens
          </div>
        </div>
      </div>

      {/* Claim Button */}
      <button
        onClick={handleClaimRewards}
        disabled={isPending || isConfirming}
        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-4 px-6 rounded-xl text-lg transition-all transform hover:scale-105"
      >
        {isPending || isConfirming 
          ? '🔄 Getting Your Rewards...' 
          : '🎁 Claim My Rewards!'
        }
      </button>

      {/* Info */}
      <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
        <div className="flex items-start space-x-2">
          <div className="text-blue-600 mt-1">💡</div>
          <div className="text-sm text-blue-700">
            <strong>Cool fact:</strong> These rewards are extra tokens on top of your original money! 
            You can claim them anytime without affecting the money you have in the bank. 
            It's like getting free pocket money! 🤑
          </div>
        </div>
      </div>
    </div>
  );
}