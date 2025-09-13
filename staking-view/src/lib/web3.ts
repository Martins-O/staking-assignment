import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { sepolia } from 'wagmi/chains'
import type { Config } from 'wagmi'

// Lazy config initialization to avoid SSR issues
let _config: Config | null = null;

export const getConfig = (): Config => {
  if (!_config) {
    _config = getDefaultConfig({
      appName: 'Simple Staking dApp',
      projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'a12b3c4d5e6f7a8b9c0d1e2f3a4b5c6d',
      chains: [sepolia],
      ssr: true, // Enable SSR mode to prevent hydration issues
    });
  }
  return _config;
};

// Export for compatibility
export const config = typeof window !== 'undefined' ? getConfig() : (null as unknown as Config);

// Contract configuration - UPDATE THESE WITH YOUR DEPLOYED CONTRACT DETAILS
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000' // Add your deployed contract address here
export const STAKING_CONTRACT_ABI = [
  // Main functions
  {
    inputs: [{ name: '_amount', type: 'uint256' }],
    name: 'stake',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: '_amount', type: 'uint256' }],
    name: 'withdraw',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'claimRewards',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'emergencyWithdraw',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // View functions
  {
    inputs: [{ name: '_user', type: 'address' }],
    name: 'getPendingRewards',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: '_user', type: 'address' }],
    name: 'getTimeUntilUnlock',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: '_user', type: 'address' }],
    name: 'getUserDetails',
    outputs: [{
      components: [
        { name: 'stakedAmount', type: 'uint256' },
        { name: 'lastStakeTimestamp', type: 'uint256' },
        { name: 'pendingRewards', type: 'uint256' },
        { name: 'timeUntilUnlock', type: 'uint256' },
        { name: 'canWithdraw', type: 'bool' }
      ],
      type: 'tuple'
    }],
    stateMutability: 'view',
    type: 'function',
  },
  // Public variables
  {
    inputs: [],
    name: 'totalStaked',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'currentRewardRate',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'stakingToken',
    outputs: [{ type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'emergencyWithdrawPenalty',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: '', type: 'address' }],
    name: 'userInfo',
    outputs: [
      { name: 'stakedAmount', type: 'uint256' },
      { name: 'lastStakeTimestamp', type: 'uint256' },
      { name: 'rewardDebt', type: 'uint256' },
      { name: 'pendingRewards', type: 'uint256' }
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getTotalRewards',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'user', type: 'address' },
      { indexed: false, name: 'amount', type: 'uint256' },
      { indexed: false, name: 'timestamp', type: 'uint256' },
      { indexed: false, name: 'newTotalStaked', type: 'uint256' },
      { indexed: false, name: 'currentRewardRate', type: 'uint256' }
    ],
    name: 'Staked',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'user', type: 'address' },
      { indexed: false, name: 'amount', type: 'uint256' },
      { indexed: false, name: 'timestamp', type: 'uint256' },
      { indexed: false, name: 'newTotalStaked', type: 'uint256' },
      { indexed: false, name: 'currentRewardRate', type: 'uint256' },
      { indexed: false, name: 'rewardsAccrued', type: 'uint256' }
    ],
    name: 'Withdrawn',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'user', type: 'address' },
      { indexed: false, name: 'amount', type: 'uint256' },
      { indexed: false, name: 'timestamp', type: 'uint256' },
      { indexed: false, name: 'newPendingRewards', type: 'uint256' },
      { indexed: false, name: 'totalStaked', type: 'uint256' }
    ],
    name: 'RewardsClaimed',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: false, name: 'oldRate', type: 'uint256' },
      { indexed: false, name: 'newRate', type: 'uint256' },
      { indexed: false, name: 'timestamp', type: 'uint256' },
      { indexed: false, name: 'totalStaked', type: 'uint256' }
    ],
    name: 'RewardRateUpdated',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'user', type: 'address' },
      { indexed: false, name: 'amount', type: 'uint256' },
      { indexed: false, name: 'penalty', type: 'uint256' },
      { indexed: false, name: 'timestamp', type: 'uint256' },
      { indexed: false, name: 'newTotalStaked', type: 'uint256' }
    ],
    name: 'EmergencyWithdrawn',
    type: 'event',
  },
] as const

// ERC20 Token ABI (for approvals and balance checks)
export const ERC20_ABI = [
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    name: 'approve',
    outputs: [{ type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' }
    ],
    name: 'allowance',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const