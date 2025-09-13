'use client';

import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useReadContract, useAccount } from 'wagmi';
import { formatEther } from 'viem';
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI } from '../lib/web3';

export function EmergencyWithdraw() {
  const [showWarning, setShowWarning] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const { address } = useAccount();
  
  const { writeContract, data: hash, isPending } = useWriteContract();
  
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash,
  });

  // Get user info
  const { data: userInfo } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'userInfo',
    args: address ? [address] : undefined,
  });

  // Get emergency penalty rate
  const { data: emergencyPenalty } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'emergencyWithdrawPenalty',
  });

  const handleEmergencyWithdraw = async () => {
    await writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: STAKING_CONTRACT_ABI,
      functionName: 'emergencyWithdraw',
    });
  };

  if (!userInfo) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">⏳</div>
        <p className="text-gray-500">Loading your account...</p>
      </div>
    );
  }

  const [stakedAmount] = userInfo;
  const stakedAmountNum = Number(formatEther(stakedAmount));
  const penaltyRate = emergencyPenalty ? Number(emergencyPenalty) : 0;
  const penaltyAmount = (stakedAmountNum * penaltyRate) / 100;
  const youWillGet = stakedAmountNum - penaltyAmount;

  if (stakedAmountNum === 0) {
    return (
      <div className="text-center space-y-4">
        <div className="text-6xl mb-4">🚨</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">No Money to Withdraw</h3>
        <p className="text-gray-600">
          You don't have any money in the bank to withdraw.
        </p>
        
        <div className="bg-green-50 p-4 rounded-xl border border-green-200 max-w-md mx-auto">
          <p className="text-green-700 text-sm">
            ✅ <strong>Good news:</strong> Since you don't have money in the bank, 
            you don't need to worry about emergency withdrawals right now!
          </p>
        </div>
      </div>
    );
  }

  if (!showWarning) {
    return (
      <div className="text-center space-y-6">
        <div className="text-6xl mb-4">🚨</div>
        <h3 className="text-2xl font-bold text-red-600 mb-2">Emergency Withdrawal</h3>
        <p className="text-gray-600 max-w-md mx-auto">
          This is for emergencies only! You can get your money back immediately, 
          but the bank will keep some of it as a penalty.
        </p>

        <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-200 max-w-md mx-auto">
          <div className="text-yellow-700 text-center">
            <div className="text-2xl mb-2">💰</div>
            <div className="text-sm mb-2">Money in Bank:</div>
            <div className="text-xl font-bold mb-3">{stakedAmountNum.toFixed(4)} tokens</div>
            <div className="text-sm mb-2">Penalty Rate:</div>
            <div className="text-lg font-bold text-red-600">{penaltyRate}%</div>
          </div>
        </div>

        <button
          onClick={() => setShowWarning(true)}
          className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-xl transition-colors"
        >
          ⚠️ I Need Emergency Withdrawal
        </button>

        <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 max-w-md mx-auto">
          <p className="text-blue-700 text-sm">
            💡 <strong>Better option:</strong> If it's not a real emergency, 
            try waiting until your normal withdrawal time. You'll get all your money back 
            plus bonus rewards! 🎁
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="text-6xl mb-4">⚠️</div>
        <h3 className="text-2xl font-bold text-red-600 mb-2">Emergency Withdrawal Warning</h3>
        <p className="text-gray-600">
          Are you sure you want to do this? You'll lose some of your money as a penalty!
        </p>
      </div>

      {/* Breakdown */}
      <div className="bg-red-50 p-6 rounded-xl border-2 border-red-200">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-red-700 font-medium">Your Money in Bank:</span>
            <span className="text-xl font-bold text-red-800">{stakedAmountNum.toFixed(4)} tokens</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-red-700 font-medium">Penalty ({penaltyRate}%):</span>
            <span className="text-xl font-bold text-red-600">-{penaltyAmount.toFixed(4)} tokens</span>
          </div>
          
          <hr className="border-red-200" />
          
          <div className="flex justify-between items-center">
            <span className="text-red-700 font-bold">You Will Get:</span>
            <span className="text-2xl font-bold text-red-800">{youWillGet.toFixed(4)} tokens</span>
          </div>
        </div>
      </div>

      {/* Confirmation Checkbox */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isConfirmed}
            onChange={(e) => setIsConfirmed(e.target.checked)}
            className="mt-1 h-5 w-5 text-red-600"
          />
          <div className="text-sm text-gray-700">
            <strong>I understand</strong> that I will lose {penaltyAmount.toFixed(4)} tokens 
            (that's {penaltyRate}% of my money) as a penalty for taking my money out early. 
            I also understand that I will lose any rewards I haven't claimed yet.
          </div>
        </label>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={handleEmergencyWithdraw}
          disabled={!isConfirmed || isPending || isConfirming}
          className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-xl text-lg transition-colors"
        >
          {isPending || isConfirming 
            ? '🔄 Emergency Withdrawing...' 
            : '🚨 Emergency Withdraw Now'
          }
        </button>

        <button
          onClick={() => {
            setShowWarning(false);
            setIsConfirmed(false);
          }}
          className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-xl transition-colors"
        >
          ❌ Cancel - I'll Wait
        </button>
      </div>

      {/* Final Warning */}
      <div className="bg-orange-50 p-4 rounded-xl border border-orange-200">
        <div className="flex items-start space-x-2">
          <div className="text-orange-600 mt-1">🔔</div>
          <div className="text-sm text-orange-700">
            <strong>Last chance to change your mind!</strong> This emergency withdrawal 
            cannot be undone. You will lose {penaltyAmount.toFixed(4)} tokens forever. 
            Consider waiting if this is not a real emergency! 🤔
          </div>
        </div>
      </div>
    </div>
  );
}