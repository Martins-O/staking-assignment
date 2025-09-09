'use client';

import { useState, useEffect } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useReadContract, useAccount } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI } from '../lib/web3';
import { useQueryClient } from '@tanstack/react-query';
import { saveTransaction } from '../lib/transactionHistory';

export function WithdrawForm() {
  const [amount, setAmount] = useState('');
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
        type: 'withdraw',
        amount: amount,
        timestamp: Date.now(),
        status: 'completed'
      });
      setAmount('');
    }
  }, [isSuccess, queryClient, hash, amount]);

  // Get user details
  const { data: userDetails } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'getUserDetails',
    args: address ? [address] : undefined,
  });

  const handleWithdraw = async () => {
    if (!amount) return;

    await writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: STAKING_CONTRACT_ABI,
      functionName: 'withdraw',
      args: [parseEther(amount)],
    });
  };

  if (!userDetails) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">⏳</div>
        <p className="text-gray-500">Loading your bank account...</p>
      </div>
    );
  }

  const { stakedAmount, canWithdraw } = userDetails;
  const stakedAmountNum = Number(formatEther(stakedAmount));

  if (stakedAmountNum === 0) {
    return (
      <div className="text-center space-y-4">
        <div className="text-6xl mb-4">🏦</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">No Money in the Bank</h3>
        <p className="text-gray-600">
          You don't have any money in the bank yet. Go to the "Stake" tab to put some money in!
        </p>
        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 max-w-md mx-auto">
          <p className="text-blue-700 text-sm">
            💡 <strong>Tip:</strong> Put money in the bank first, then come back here to take it out later!
          </p>
        </div>
      </div>
    );
  }

  if (!canWithdraw) {
    return (
      <div className="text-center space-y-4">
        <div className="text-6xl mb-4">🔒</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Money is Still Locked</h3>
        <p className="text-gray-600 mb-4">
          Your money is still locked in the bank. You need to wait a bit longer before you can take it out.
        </p>
        
        <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-200 max-w-md mx-auto">
          <div className="text-yellow-700 text-center">
            <div className="text-2xl mb-2">⏰</div>
            <div className="font-semibold mb-2">Your money in the bank:</div>
            <div className="text-xl font-bold">{stakedAmountNum.toFixed(4)} tokens</div>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 max-w-md mx-auto">
          <p className="text-blue-700 text-sm">
            💡 <strong>Good news:</strong> While you wait, your money is earning rewards every minute!
            Check the "Claim" tab to see how much you've earned! 🎁
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="text-6xl mb-4">💸</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Take Money Out of the Bank</h3>
        <p className="text-gray-600">
          Your money is ready! You can take some or all of it out now.
        </p>
      </div>

      {/* Available Balance */}
      <div className="bg-green-50 p-4 rounded-xl border border-green-100">
        <div className="text-center">
          <div className="text-sm text-green-600 mb-1">Money You Can Take Out</div>
          <div className="text-2xl font-bold text-green-800">
            {stakedAmountNum.toFixed(4)} tokens
          </div>
        </div>
      </div>

      {/* Amount Input */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">
          How much do you want to take out? 💰
        </label>
        <div className="relative">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            max={stakedAmountNum}
            className="w-full px-4 py-3 text-lg border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <div className="absolute right-3 top-3 text-gray-500">tokens</div>
        </div>
        
        {/* Quick Amount Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setAmount((stakedAmountNum * 0.25).toString())}
            className="flex-1 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            25%
          </button>
          <button
            onClick={() => setAmount((stakedAmountNum * 0.5).toString())}
            className="flex-1 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            50%
          </button>
          <button
            onClick={() => setAmount((stakedAmountNum * 0.75).toString())}
            className="flex-1 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            75%
          </button>
          <button
            onClick={() => setAmount(stakedAmountNum.toString())}
            className="flex-1 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            ALL
          </button>
        </div>
      </div>

      {/* Withdraw Button */}
      <button
        onClick={handleWithdraw}
        disabled={!amount || Number(amount) <= 0 || Number(amount) > stakedAmountNum || isPending || isConfirming}
        className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-xl text-lg transition-colors"
      >
        {isPending || isConfirming 
          ? '🔄 Taking Money Out...' 
          : '💸 Take Out of Bank'
        }
      </button>

      {/* Info */}
      <div className="bg-green-50 p-4 rounded-xl border border-green-200">
        <div className="flex items-start space-x-2">
          <div className="text-green-600 mt-1">✅</div>
          <div className="text-sm text-green-700">
            <strong>Great job!</strong> Your money was locked long enough to earn rewards! 
            Don't forget to claim your rewards too - they're like bonus money the bank gives you! 🎁
          </div>
        </div>
      </div>
    </div>
  );
}