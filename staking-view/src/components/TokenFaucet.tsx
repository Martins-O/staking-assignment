'use client';

import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useReadContract, useWaitForTransactionReceipt } from 'wagmi';
import { formatEther } from 'viem';
import { AccessibleButton } from './ui/AccessibleButton';
import { playNotificationSound } from '../lib/soundUtils';
import { useFaucetStatus } from '../lib/useFaucetStatus';

// Mock Token ABI for faucet function
const MOCK_TOKEN_ABI = [
  {
    name: 'faucet',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const;

const TOKEN_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_ADDRESS as `0x${string}`;
const FAUCET_AMOUNT = 1000; // 1000 STK tokens
const MAX_BALANCE = 10000; // Maximum balance allowed for faucet

export function TokenFaucet() {
  const { address, isConnected } = useAccount();
  const [error, setError] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  
  // Faucet rate limiting
  const { 
    canUseFaucet: canUseFaucetByTime, 
    timesUsed, 
    recordFaucetUsage, 
    formatTimeRemaining 
  } = useFaucetStatus();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Get user's token balance
  const { data: balance, refetch: refetchBalance } = useReadContract({
    address: TOKEN_ADDRESS,
    abi: MOCK_TOKEN_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { 
      enabled: !!address && TOKEN_ADDRESS !== '0x0000000000000000000000000000000000000000' 
    }
  });

  // Faucet transaction
  const { 
    writeContract: claimTokens, 
    data: hash, 
    isPending,
    error: writeError 
  } = useWriteContract();

  // Wait for transaction confirmation
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  // Handle successful transaction
  useEffect(() => {
    if (isSuccess) {
      playNotificationSound('success');
      refetchBalance();
      recordFaucetUsage();
      setError(null);
    }
  }, [isSuccess, refetchBalance, recordFaucetUsage]);

  // Handle errors
  useEffect(() => {
    if (writeError) {
      const errorMessage = writeError.message.includes('You already have enough tokens')
        ? 'You already have enough tokens! Maximum 10,000 STK allowed.'
        : writeError.message.includes('User rejected')
        ? 'Transaction cancelled by user'
        : 'Failed to claim tokens. Please try again.';
      
      setError(errorMessage);
      playNotificationSound('warning');
    }
  }, [writeError]);

  const handleClaimTokens = async () => {
    if (!address) return;

    try {
      setError(null);
      await claimTokens({
        address: TOKEN_ADDRESS,
        abi: MOCK_TOKEN_ABI,
        functionName: 'faucet',
      });
    } catch (error) {
      console.error('Faucet error:', error);
    }
  };

  if (!isMounted) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8" aria-busy="true">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg">
            🚰
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Token Faucet</h2>
        </div>
        <div className="h-8 bg-gray-200 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <section 
        className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8"
        aria-labelledby="faucet-title"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg">
            🚰
          </div>
          <h2 id="faucet-title" className="text-2xl font-bold text-gray-800">
            Token Faucet
          </h2>
        </div>
        
        <div className="text-center py-8">
          <div className="text-6xl mb-4" aria-hidden="true">🔌</div>
          <p className="text-gray-600 text-lg mb-2">Connect your wallet to claim test tokens</p>
          <p className="text-gray-500 text-sm">
            Get {FAUCET_AMOUNT} STK tokens for testing the staking platform
          </p>
        </div>
      </section>
    );
  }

  const currentBalance = balance ? parseFloat(formatEther(balance)) : 0;
  const canClaimByBalance = currentBalance < MAX_BALANCE;
  const canClaim = canClaimByBalance && canUseFaucetByTime;
  const isProcessing = isPending || isConfirming;

  return (
    <section 
      className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8"
      aria-labelledby="faucet-title"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg">
          🚰
        </div>
        <h2 id="faucet-title" className="text-2xl font-bold text-gray-800">
          Token Faucet
        </h2>
      </div>

      {/* Current Balance */}
      <div className="bg-blue-50 border border-blue-200 p-6 rounded-2xl mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl" aria-hidden="true">💰</span>
            <span className="text-blue-700 font-bold">Your STK Balance</span>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-800">
              {currentBalance.toLocaleString()} STK
            </div>
          </div>
        </div>
      </div>

      {/* Faucet Info */}
      <div className="bg-green-50 border border-green-200 p-6 rounded-2xl mb-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl" aria-hidden="true">🎁</span>
          <span className="text-green-700 font-bold">Free Test Tokens</span>
        </div>
        <div className="space-y-2 text-green-700">
          <p>• Get {FAUCET_AMOUNT} STK tokens instantly</p>
          <p>• Use for testing staking functionality</p>
          <p>• Maximum {MAX_BALANCE.toLocaleString()} STK per wallet</p>
          <p>• 5-minute cooldown between claims</p>
          <p>• Available on Sepolia testnet only</p>
        </div>
        
        {/* Usage Statistics */}
        {timesUsed > 0 && (
          <div className="mt-4 pt-4 border-t border-green-200">
            <div className="flex items-center gap-2 text-green-600">
              <span className="text-sm">📊</span>
              <span className="text-sm font-medium">
                You've claimed {timesUsed} time{timesUsed !== 1 ? 's' : ''} 
                ({(timesUsed * FAUCET_AMOUNT).toLocaleString()} STK total)
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Claim Button */}
      <div className="space-y-4">
        {canClaim ? (
          <AccessibleButton
            onClick={handleClaimTokens}
            disabled={isProcessing}
            variant="primary"
            className="w-full py-4 text-lg font-bold"
            aria-label={`Claim ${FAUCET_AMOUNT} STK tokens from faucet`}
          >
            {isProcessing ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                {isPending ? 'Confirming...' : 'Processing...'}
              </>
            ) : (
              <>
                <span className="mr-2">🚰</span>
                Claim {FAUCET_AMOUNT} STK Tokens
              </>
            )}
          </AccessibleButton>
        ) : !canClaimByBalance ? (
          <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-2xl text-center">
            <div className="text-4xl mb-2" aria-hidden="true">🔒</div>
            <div className="text-yellow-700 font-bold text-lg mb-2">
              Balance Limit Reached
            </div>
            <p className="text-yellow-600">
              You have {currentBalance.toLocaleString()} STK tokens. 
              The faucet limit is {MAX_BALANCE.toLocaleString()} STK per wallet.
            </p>
          </div>
        ) : (
          <div className="bg-orange-50 border border-orange-200 p-6 rounded-2xl text-center">
            <div className="text-4xl mb-2" aria-hidden="true">⏰</div>
            <div className="text-orange-700 font-bold text-lg mb-2">
              Cooldown Period
            </div>
            <p className="text-orange-600 mb-3">
              Please wait {formatTimeRemaining()} before claiming again.
            </p>
            <div className="text-sm text-orange-500">
              This prevents spam and ensures fair distribution of test tokens.
            </div>
          </div>
        )}

        {/* Transaction Status */}
        {isSuccess && (
          <div className="bg-green-50 border border-green-200 p-4 rounded-2xl text-center">
            <div className="text-2xl mb-2" aria-hidden="true">✅</div>
            <div className="text-green-700 font-bold">
              Successfully claimed {FAUCET_AMOUNT} STK tokens!
            </div>
            <p className="text-green-600 text-sm mt-1">
              Tokens have been added to your wallet
            </p>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-red-500 text-xl">⚠️</span>
                <div className="text-red-700 font-medium">{error}</div>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-600 transition-colors"
                aria-label="Dismiss error"
              >
                <span className="text-lg">×</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Help Text */}
      <div className="mt-6 text-center">
        <div className="text-sm text-gray-500">
          Need help? These are test tokens on Sepolia testnet only.
        </div>
      </div>
    </section>
  );
}