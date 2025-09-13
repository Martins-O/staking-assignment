import { useQuery } from '@apollo/client/react';
import { 
  GET_USER_STATS, 
  GET_USER_STAKES, 
  GET_USER_WITHDRAWALS, 
  GET_USER_REWARD_CLAIMS,
  GET_PROTOCOL_STATS, 
  GET_RECENT_STAKES, 
  GET_RECENT_WITHDRAWALS,
  GET_DAILY_STATS, 
  GET_HOURLY_STATS, 
  GET_REWARD_RATE_HISTORY,
  GET_PROTOCOL_EVENTS,
  GET_USER_DASHBOARD
} from './subgraph-queries';

// Type definitions
export interface User {
  id: string;
  stakedAmount: string;
  totalRewardsClaimed: string;
  totalStakes: string;
  totalWithdraws: string;
  lastStakeTimestamp: string;
  pendingRewards: string;
  createdAt: string;
  updatedAt: string;
}

export interface Stake {
  id: string;
  amount: string;
  timestamp: string;
  newTotalStaked: string;
  currentRewardRate: string;
  blockNumber: string;
  transactionHash: string;
}

export interface Withdrawal {
  id: string;
  amount: string;
  timestamp: string;
  newTotalStaked: string;
  currentRewardRate: string;
  rewardsAccrued: string;
  blockNumber: string;
  transactionHash: string;
}

export interface RewardClaim {
  id: string;
  amount: string;
  timestamp: string;
  newPendingRewards: string;
  totalStaked: string;
  blockNumber: string;
  transactionHash: string;
}

export interface StakingProtocol {
  id: string;
  stakingToken: string;
  totalStaked: string;
  currentRewardRate: string;
  totalUsers: string;
  totalRewardsPaid: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyProtocolStats {
  id: string;
  date: string;
  totalStaked: string;
  totalUsers: string;
  dailyStakeVolume: string;
  dailyWithdrawVolume: string;
  dailyRewardsClaimed: string;
  averageRewardRate: string;
  newUsers: string;
  activeUsers: string;
}

export interface HourlyProtocolStats {
  id: string;
  timestamp: string;
  totalStaked: string;
  currentRewardRate: string;
  hourlyStakeVolume: string;
  hourlyWithdrawVolume: string;
  hourlyRewardsClaimed: string;
  activeUsers: string;
}

export interface RewardRateUpdate {
  id: string;
  oldRate: string;
  newRate: string;
  timestamp: string;
  totalStaked: string;
  blockNumber: string;
  transactionHash: string;
}

export interface ProtocolEvent {
  id: string;
  type: string;
  timestamp: string;
  blockNumber: string;
  transactionHash: string;
  user?: string;
  amount?: string;
}

// Custom hooks
export function useUserStats(userAddress?: string) {
  return useQuery<{ user: User | null }>(GET_USER_STATS, {
    variables: { userAddress: userAddress?.toLowerCase() },
    skip: !userAddress,
    pollInterval: 30000, // Poll every 30 seconds
  });
}

export function useUserStakes(userAddress?: string, first = 10, skip = 0) {
  return useQuery<{ user: { stakes: Stake[] } | null }>(GET_USER_STAKES, {
    variables: { userAddress: userAddress?.toLowerCase(), first, skip },
    skip: !userAddress,
    pollInterval: 30000,
  });
}

export function useUserWithdrawals(userAddress?: string, first = 10, skip = 0) {
  return useQuery<{ user: { withdrawals: Withdrawal[] } | null }>(GET_USER_WITHDRAWALS, {
    variables: { userAddress: userAddress?.toLowerCase(), first, skip },
    skip: !userAddress,
    pollInterval: 30000,
  });
}

export function useUserRewardClaims(userAddress?: string, first = 10, skip = 0) {
  return useQuery<{ user: { rewardClaims: RewardClaim[] } | null }>(GET_USER_REWARD_CLAIMS, {
    variables: { userAddress: userAddress?.toLowerCase(), first, skip },
    skip: !userAddress,
    pollInterval: 30000,
  });
}

export function useProtocolStats() {
  return useQuery<{ stakingProtocol: StakingProtocol | null }>(GET_PROTOCOL_STATS, {
    pollInterval: 30000,
  });
}

export function useRecentStakes(first = 10) {
  return useQuery<{ stakes: (Stake & { user: { id: string } })[] }>(GET_RECENT_STAKES, {
    variables: { first },
    pollInterval: 30000,
  });
}

export function useRecentWithdrawals(first = 10) {
  return useQuery<{ withdrawals: (Withdrawal & { user: { id: string } })[] }>(GET_RECENT_WITHDRAWALS, {
    variables: { first },
    pollInterval: 30000,
  });
}

export function useDailyStats(first = 30) {
  return useQuery<{ dailyProtocolStats: DailyProtocolStats[] }>(GET_DAILY_STATS, {
    variables: { first },
    pollInterval: 60000, // Poll every minute for stats
  });
}

export function useHourlyStats(first = 24) {
  return useQuery<{ hourlyProtocolStats: HourlyProtocolStats[] }>(GET_HOURLY_STATS, {
    variables: { first },
    pollInterval: 60000,
  });
}

export function useRewardRateHistory(first = 50) {
  return useQuery<{ rewardRateUpdates: RewardRateUpdate[] }>(GET_REWARD_RATE_HISTORY, {
    variables: { first },
    pollInterval: 60000,
  });
}

export function useProtocolEvents(first = 50, type?: string) {
  return useQuery<{ protocolEvents: ProtocolEvent[] }>(GET_PROTOCOL_EVENTS, {
    variables: { first, type },
    pollInterval: 30000,
  });
}

export function useUserDashboard(userAddress?: string) {
  return useQuery<{
    user: User & {
      stakes: Stake[];
      withdrawals: Withdrawal[];
      rewardClaims: RewardClaim[];
    } | null;
    stakingProtocol: StakingProtocol | null;
  }>(GET_USER_DASHBOARD, {
    variables: { userAddress: userAddress?.toLowerCase() },
    skip: !userAddress,
    pollInterval: 30000,
  });
}

// Utility functions
export function formatTokenAmount(amount: string, decimals = 18): string {
  const value = BigInt(amount);
  const divisor = BigInt(10 ** decimals);
  const quotient = value / divisor;
  const remainder = value % divisor;
  
  if (remainder === BigInt(0)) {
    return quotient.toString();
  }
  
  const remainderStr = remainder.toString().padStart(decimals, '0');
  const trimmedRemainder = remainderStr.replace(/0+$/, '');
  
  if (trimmedRemainder === '') {
    return quotient.toString();
  }
  
  return `${quotient}.${trimmedRemainder}`;
}

export function formatTimestamp(timestamp: string): string {
  return new Date(parseInt(timestamp) * 1000).toLocaleString();
}

export function formatPercentage(rate: string): string {
  return `${(parseFloat(rate)).toFixed(2)}%`;
}

export function shortenAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}