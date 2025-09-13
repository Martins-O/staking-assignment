import { gql } from '@apollo/client';

// Protocol-wide statistics
export const GET_PROTOCOL_STATS = gql`
  query GetProtocolStats {
    stakingProtocol(id: "staking-protocol") {
      id
      totalStaked
      currentRewardRate
      totalUsers
      totalRewardsPaid
      createdAt
      updatedAt
    }
  }
`;

// User statistics and history
export const GET_USER_STATS = gql`
  query GetUserStats($userAddress: String!) {
    user(id: $userAddress) {
      id
      stakedAmount
      totalRewardsClaimed
      totalStakes
      totalWithdraws
      lastStakeTimestamp
      pendingRewards
      createdAt
      updatedAt
    }
  }
`;

// User transaction history
export const GET_USER_TRANSACTIONS = gql`
  query GetUserTransactions($userAddress: String!, $first: Int = 10, $skip: Int = 0) {
    user(id: $userAddress) {
      id
      stakes(first: $first, skip: $skip, orderBy: timestamp, orderDirection: desc) {
        id
        amount
        timestamp
        newTotalStaked
        currentRewardRate
        blockNumber
        transactionHash
      }
      withdrawals(first: $first, skip: $skip, orderBy: timestamp, orderDirection: desc) {
        id
        amount
        timestamp
        newTotalStaked
        currentRewardRate
        rewardsAccrued
        blockNumber
        transactionHash
      }
      rewardClaims(first: $first, skip: $skip, orderBy: timestamp, orderDirection: desc) {
        id
        amount
        timestamp
        newPendingRewards
        totalStaked
        blockNumber
        transactionHash
      }
      emergencyWithdrawals(first: $first, skip: $skip, orderBy: timestamp, orderDirection: desc) {
        id
        amount
        penalty
        timestamp
        newTotalStaked
        blockNumber
        transactionHash
      }
    }
  }
`;

// Recent protocol activities
export const GET_RECENT_ACTIVITIES = gql`
  query GetRecentActivities($first: Int = 20) {
    protocolEvents(first: $first, orderBy: timestamp, orderDirection: desc) {
      id
      type
      timestamp
      blockNumber
      transactionHash
      user
      amount
    }
  }
`;

// Daily statistics for analytics
export const GET_DAILY_STATS = gql`
  query GetDailyStats($days: Int = 30) {
    dailyProtocolStats(first: $days, orderBy: date, orderDirection: desc) {
      id
      date
      totalStaked
      totalUsers
      dailyStakeVolume
      dailyWithdrawVolume
      dailyRewardsClaimed
      averageRewardRate
      newUsers
      activeUsers
    }
  }
`;

// Hourly statistics for detailed analytics
export const GET_HOURLY_STATS = gql`
  query GetHourlyStats($hours: Int = 24) {
    hourlyProtocolStats(first: $hours, orderBy: timestamp, orderDirection: desc) {
      id
      timestamp
      totalStaked
      currentRewardRate
      hourlyStakeVolume
      hourlyWithdrawVolume
      hourlyRewardsClaimed
      activeUsers
    }
  }
`;

// APR rate changes over time
export const GET_REWARD_RATE_HISTORY = gql`
  query GetRewardRateHistory($first: Int = 50) {
    rewardRateUpdates(first: $first, orderBy: timestamp, orderDirection: desc) {
      id
      oldRate
      newRate
      timestamp
      totalStaked
      blockNumber
      transactionHash
    }
  }
`;

// Top stakers
export const GET_TOP_STAKERS = gql`
  query GetTopStakers($first: Int = 10) {
    users(first: $first, orderBy: stakedAmount, orderDirection: desc, where: { stakedAmount_gt: "0" }) {
      id
      stakedAmount
      totalRewardsClaimed
      totalStakes
      lastStakeTimestamp
    }
  }
`;

// Search for specific transactions
export const SEARCH_TRANSACTIONS = gql`
  query SearchTransactions($transactionHash: String!) {
    stakes(where: { transactionHash: $transactionHash }) {
      id
      user {
        id
      }
      amount
      timestamp
      currentRewardRate
      blockNumber
      transactionHash
    }
    withdrawals(where: { transactionHash: $transactionHash }) {
      id
      user {
        id
      }
      amount
      timestamp
      rewardsAccrued
      blockNumber
      transactionHash
    }
    rewardClaims(where: { transactionHash: $transactionHash }) {
      id
      user {
        id
      }
      amount
      timestamp
      blockNumber
      transactionHash
    }
  }
`;