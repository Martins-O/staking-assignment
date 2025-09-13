'use client';

import { useState, useEffect } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useReadContract, useAccount } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI, ERC20_ABI } from '../lib/web3';
import { useQueryClient } from '@tanstack/react-query';
import { saveTransaction } from '../lib/transactionHistory';
import ErrorNotification from './ErrorNotification';
import { FormInput } from './ui/FormInput';
import { AccessibleButton } from './ui/AccessibleButton';
import { GasEstimateDisplay } from './ui/GasEstimateDisplay';
import { useRealtimeGasEstimate } from '../lib/gasEstimation';
import { formatTokenAmount, validateTokenAmount, announceToScreenReader } from '../lib/uiUtils';

export function StakeForm() {
  const [amount, setAmount] = useState('');
  const [isApproving, setIsApproving] = useState(false);
  const [error, setError] = useState<unknown | null>(null);
  const [validationState, setValidationState] = useState<{isValid: boolean, error?: string}>({ isValid: false });
  const { address } = useAccount();
  const queryClient = useQueryClient();
  
  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract();
  const { writeContract: approveContract, data: approveHash, isPending: isApprovePending, error: approveError } = useWriteContract();
  
  const { isLoading: isConfirming, isSuccess: isStakeSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const { isLoading: isApproveConfirming, isSuccess: isApproveSuccess } = useWaitForTransactionReceipt({
    hash: approveHash,
  });

  // Handle errors
  useEffect(() => {
    if (writeError) {
      setError(writeError);
    }
    if (approveError) {
      setError(approveError);
    }
  }, [writeError, approveError]);

  // Get staking token address
  const { data: stakingToken } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'stakingToken',
  });

  // Gas estimation for current amount
  const stakeGasEstimate = useRealtimeGasEstimate('stake', { amount });
  const approveGasEstimate = useRealtimeGasEstimate('approve', { 
    amount, 
    tokenAddress: stakingToken as string 
  });

  // Auto-refresh data after successful transactions
  useEffect(() => {
    if (isStakeSuccess || isApproveSuccess) {
      // Clear any previous errors on success
      setError(null);
      
      // Announce success to screen readers
      if (isStakeSuccess) {
        announceToScreenReader(`Successfully staked ${amount} tokens`);
      } else if (isApproveSuccess) {
        announceToScreenReader('Token approval successful, you can now stake');
      }
      
      // Invalidate all queries to refresh data
      queryClient.invalidateQueries();
      
      // Save transaction to history
      if (isStakeSuccess && hash) {
        const transaction = {
          hash,
          type: 'stake' as const,
          amount: amount,
          timestamp: Date.now(),
          status: 'completed' as const
        };
        saveTransaction(transaction);
        setAmount(''); // Clear form
        setValidationState({ isValid: false }); // Reset validation
      }
    }
  }, [isStakeSuccess, isApproveSuccess, queryClient, hash, amount]);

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
      setError(error);
      console.error('Approve failed:', error);
    }
    setIsApproving(false);
  };

  const handleStake = async () => {
    if (!amount) return;

    try {
      await writeContract({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: STAKING_CONTRACT_ABI,
        functionName: 'stake',
        args: [parseEther(amount)],
      });
    } catch (error) {
      setError(error);
      console.error('Stake failed:', error);
    }
  };

  const needsApproval = allowance && amount && validationState.isValid
    ? allowance < parseEther(amount)
    : true;

  const canStake = validationState.isValid && 
    amount && 
    userBalance && 
    parseEther(amount) <= userBalance && 
    !needsApproval;

  const handleAmountChange = (value: string, validation: {isValid: boolean, error?: string}) => {
    setAmount(value);
    setValidationState(validation);
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div 
          className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-3xl flex items-center justify-center text-4xl shadow-lg mx-auto mb-6"
          aria-hidden="true"
        >
          🏦
        </div>
        <h3 className="text-3xl font-bold text-gray-800 mb-4">
          Stake Tokens
        </h3>
        <p className="text-gray-600 text-lg">
          Stake your tokens to earn rewards over time
        </p>
      </div>

      {/* Balance Display */}
      <div className="bg-blue-50 border border-blue-200 p-6 rounded-2xl shadow-sm">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-2xl" aria-hidden="true">💳</span>
            <h4 className="text-blue-700 font-bold text-lg">Available Balance</h4>
          </div>
          <div className="text-3xl font-bold text-blue-800">
            {userBalance ? formatTokenAmount(formatEther(userBalance)) : 'Loading...'}
          </div>
        </div>
      </div>

      {/* Amount Input */}
      <FormInput
        label="Amount to Stake"
        type="number"
        placeholder="0.0"
        value={amount}
        validation="token"
        validationParams={{
          balance: userBalance ? formatEther(userBalance) : undefined,
          min: "0.001"
        }}
        onValueChange={handleAmountChange}
        helpText="Enter the amount of tokens you want to stake"
        suffix="tokens"
        required
        className="text-center text-xl"
      />
      
      {/* Quick Amount Buttons */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: '25%', multiplier: 0.25 },
          { label: '50%', multiplier: 0.5 },
          { label: '75%', multiplier: 0.75 },
          { label: 'MAX', multiplier: 1 }
        ].map(({ label, multiplier }) => (
          <AccessibleButton
            key={label}
            variant="secondary"
            size="sm"
            onClick={() => {
              if (userBalance) {
                const newAmount = (Number(formatEther(userBalance)) * multiplier).toString();
                setAmount(newAmount);
                const validation = validateTokenAmount(newAmount, formatEther(userBalance), "0.001");
                setValidationState(validation);
              }
            }}
            disabled={!userBalance}
            aria-label={`Set amount to ${label} of balance`}
          >
            {label}
          </AccessibleButton>
        ))}
      </div>

      {/* Gas Estimation */}
      {validationState.isValid && amount && (
        <div className="space-y-4">
          {needsApproval && (
            <GasEstimateDisplay 
              estimate={approveGasEstimate}
              action="Token Approval"
              compact
            />
          )}
          <GasEstimateDisplay 
            estimate={stakeGasEstimate}
            action="Stake Tokens"
            compact
          />
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-4">
        {needsApproval && amount && validationState.isValid && (
          <AccessibleButton
            variant="warning"
            size="lg"
            fullWidth
            onClick={handleApprove}
            loading={isApproving || isApprovePending || isApproveConfirming}
            loadingText="Approving tokens..."
            icon="✋"
            aria-describedby="approve-help"
          >
            Approve Token Spending
          </AccessibleButton>
        )}

        <AccessibleButton
          variant="success"
          size="lg"
          fullWidth
          onClick={handleStake}
          loading={isPending || isConfirming}
          loadingText="Staking tokens..."
          disabled={!canStake}
          icon="🏦"
          aria-describedby="stake-help"
        >
          Stake Tokens
        </AccessibleButton>
        
        <div className="text-sm text-gray-600 space-y-1">
          {needsApproval && amount && validationState.isValid && (
            <p id="approve-help">
              First, approve the contract to spend your tokens. This is a one-time security step.
            </p>
          )}
          <p id="stake-help">
            {canStake 
              ? 'Ready to stake your tokens and start earning rewards!'
              : 'Enter a valid amount to stake your tokens'
            }
          </p>
        </div>
      </div>

      {/* Important Information */}
      <div className="bg-blue-50 border border-blue-200 p-6 rounded-2xl">
        <div className="flex items-start gap-4">
          <span className="text-2xl flex-shrink-0" aria-hidden="true">💡</span>
          <div className="text-blue-800">
            <h4 className="font-bold text-lg mb-2">Important Information</h4>
            <ul className="space-y-2 text-sm">
              <li>• Staked tokens are locked for a minimum period</li>
              <li>• Rewards are calculated and distributed per minute</li>
              <li>• Early withdrawal incurs a penalty fee</li>
              <li>• Your staked tokens are secure in the smart contract</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Error Notification */}
      <ErrorNotification 
        error={error} 
        onClose={() => setError(null)} 
      />
    </div>
  );
}