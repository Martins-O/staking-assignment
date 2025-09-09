'use client';

import { useState, useEffect } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useReadContract, useAccount } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI, ERC20_ABI } from '../lib/web3';
import { useQueryClient } from '@tanstack/react-query';
import { saveTransaction } from '../lib/transactionHistory';

export function StakeForm() {
  const [amount, setAmount] = useState('');
  const [isApproving, setIsApproving] = useState(false);
  const { address } = useAccount();
  const queryClient = useQueryClient();
  
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { writeContract: approveContract, data: approveHash, isPending: isApprovePending } = useWriteContract();
  
  const { isLoading: isConfirming, isSuccess: isStakeSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const { isLoading: isApproveConfirming, isSuccess: isApproveSuccess } = useWaitForTransactionReceipt({
    hash: approveHash,
  });

  // Auto-refresh data after successful transactions
  useEffect(() => {
    if (isStakeSuccess || isApproveSuccess) {
      // Invalidate all queries to refresh data
      queryClient.invalidateQueries();
      
      // Save transaction to history
      if (isStakeSuccess && hash) {
        const transaction = {
          hash,
          type: 'stake',
          amount: amount,
          timestamp: Date.now(),
          status: 'completed'
        };
        saveTransaction(transaction);
        setAmount(''); // Clear form
      }
    }
  }, [isStakeSuccess, isApproveSuccess, queryClient, hash, amount]);

  // Get staking token address
  const { data: stakingToken } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'stakingToken',
  });

  // Get user token balance
  const { data: userBalance } = useReadContract({
    address: stakingToken as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: !!address && !!stakingToken }
  });

  // Get current allowance
  const { data: allowance } = useReadContract({
    address: stakingToken as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: address && stakingToken ? [address, CONTRACT_ADDRESS as `0x${string}`] : undefined,
    query: { enabled: !!address && !!stakingToken }
  });

  const handleApprove = async () => {
    if (!amount || !stakingToken) return;

    setIsApproving(true);
    try {
      await approveContract({
        address: stakingToken as `0x${string}`,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [CONTRACT_ADDRESS as `0x${string}`, parseEther(amount)],
      });
    } catch (error) {
      console.error('Approve failed:', error);
    }
    setIsApproving(false);
  };

  const handleStake = async () => {
    if (!amount) return;

    await writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: STAKING_CONTRACT_ABI,
      functionName: 'stake',
      args: [parseEther(amount)],
    });
  };

  const needsApproval = allowance && amount 
    ? allowance < parseEther(amount)
    : true;

  const canStake = amount && 
    userBalance && 
    parseEther(amount) <= userBalance && 
    !needsApproval;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-3xl flex items-center justify-center text-4xl shadow-lg mx-auto mb-6">
          🏦
        </div>
        <h3 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
          Deposit Tokens
        </h3>
        <p className="text-gray-600 text-lg">
          Put your tokens in the vault and watch them grow magically! ✨
        </p>
      </div>

      {/* Balance Display */}
      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-2xl border border-blue-200/50 shadow-sm">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-sm">
              💳
            </div>
            <div className="text-blue-600 font-bold">Your Wallet Balance</div>
          </div>
          <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
            {userBalance ? `${Number(formatEther(userBalance)).toFixed(4)}` : 'Loading...'}
          </div>
          <div className="text-blue-600 font-medium">tokens</div>
        </div>
      </div>

      {/* Amount Input */}
      <div className="space-y-4">
        <label className="block text-xl font-bold text-gray-700 text-center">
          How much do you want to deposit? 💰
        </label>
        <div className="relative">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            className="w-full px-6 py-4 text-2xl text-center border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-green-500/20 focus:border-green-500 transition-all bg-white/80 backdrop-blur-sm"
          />
          <div className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-500 font-medium">tokens</div>
        </div>
        
        {/* Quick Amount Buttons */}
        <div className="grid grid-cols-4 gap-3">
          <button
            onClick={() => userBalance && setAmount((Number(formatEther(userBalance)) * 0.25).toString())}
            className="px-4 py-3 text-sm font-bold bg-gradient-to-br from-gray-100 to-gray-200 hover:from-green-100 hover:to-green-200 hover:text-green-700 rounded-xl transition-all duration-200 border border-gray-300 hover:border-green-300 transform hover:scale-105"
            disabled={!userBalance}
          >
            25%
          </button>
          <button
            onClick={() => userBalance && setAmount((Number(formatEther(userBalance)) * 0.5).toString())}
            className="px-4 py-3 text-sm font-bold bg-gradient-to-br from-gray-100 to-gray-200 hover:from-green-100 hover:to-green-200 hover:text-green-700 rounded-xl transition-all duration-200 border border-gray-300 hover:border-green-300 transform hover:scale-105"
            disabled={!userBalance}
          >
            50%
          </button>
          <button
            onClick={() => userBalance && setAmount((Number(formatEther(userBalance)) * 0.75).toString())}
            className="px-4 py-3 text-sm font-bold bg-gradient-to-br from-gray-100 to-gray-200 hover:from-green-100 hover:to-green-200 hover:text-green-700 rounded-xl transition-all duration-200 border border-gray-300 hover:border-green-300 transform hover:scale-105"
            disabled={!userBalance}
          >
            75%
          </button>
          <button
            onClick={() => userBalance && setAmount(Number(formatEther(userBalance)).toString())}
            className="px-4 py-3 text-sm font-bold bg-gradient-to-br from-gray-100 to-gray-200 hover:from-green-100 hover:to-green-200 hover:text-green-700 rounded-xl transition-all duration-200 border border-gray-300 hover:border-green-300 transform hover:scale-105"
            disabled={!userBalance}
          >
            MAX
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-4">
        {needsApproval && amount && (
          <button
            onClick={handleApprove}
            disabled={isApproving || isApprovePending || isApproveConfirming}
            className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-5 px-8 rounded-2xl text-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            {isApproving || isApprovePending || isApproveConfirming 
              ? '🔄 Giving Permission...' 
              : '✋ Give Permission First'
            }
          </button>
        )}

        <button
          onClick={handleStake}
          disabled={!canStake || isPending || isConfirming}
          className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-5 px-8 rounded-2xl text-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
        >
          {isPending || isConfirming 
            ? '🔄 Depositing Tokens...' 
            : '🏦 Deposit Now!'
          }
        </button>
      </div>

      {/* Info */}
      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-2xl border border-yellow-200/50 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center text-lg shadow-md flex-shrink-0">
            💡
          </div>
          <div className="text-yellow-800">
            <div className="font-bold text-lg mb-2">Important Info:</div>
            <p className="leading-relaxed">
              Once deposited, your tokens will be locked for a certain time. 
              But they'll earn magical rewards every minute while locked! 
              Your treasure stays safe in the vault. 🛡️✨
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}