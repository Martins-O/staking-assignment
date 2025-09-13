import { gql } from '@apollo/client/core';

// User-related queries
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

export const GET_USER_STAKES = gql`
  query GetUserStakes($userAddress: String!, $first: Int = 10, $skip: Int = 0) {
    user(id: $userAddress) {
      stakes(first: $first, skip: $skip, orderBy: timestamp, orderDirection: desc) {
        id
        amount
        timestamp
        newTotalStaked
        currentRewardRate
        blockNumber
        transactionHash
      }
    }
  }
`;

export const GET_USER_WITHDRAWALS = gql`
  query GetUserWithdrawals($userAddress: String!, $first: Int = 10, $skip: Int = 0) {
    user(id: $userAddress) {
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
    }
  }
`;

export const GET_USER_REWARD_CLAIMS = gql`
  query GetUserRewardClaims($userAddress: String!, $first: Int = 10, $skip: Int = 0) {
    user(id: $userAddress) {
      rewardClaims(first: $first, skip: $skip, orderBy: timestamp, orderDirection: desc) {
        id
        amount
        timestamp
        newPendingRewards
        totalStaked
        blockNumber
        transactionHash
      }
    }
  }
`;

// Protocol-related queries
export const GET_PROTOCOL_STATS = gql`
  query GetProtocolStats {
    stakingProtocol(id: "staking-protocol") {
      id
      stakingToken
      totalStaked
      currentRewardRate
      totalUsers
      totalRewardsPaid
      createdAt
      updatedAt
    }
  }
`;

export const GET_RECENT_STAKES = gql`
  query GetRecentStakes($first: Int = 10) {
    stakes(first: $first, orderBy: timestamp, orderDirection: desc) {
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
  }
`;

export const GET_RECENT_WITHDRAWALS = gql`
  query GetRecentWithdrawals($first: Int = 10) {
    withdrawals(first: $first, orderBy: timestamp, orderDirection: desc) {
      id
      user {
        id
      }
      amount
      timestamp
      currentRewardRate
      rewardsAccrued
      blockNumber
      transactionHash
    }
  }
`;

// Analytics queries
export const GET_DAILY_STATS = gql`
  query GetDailyStats($first: Int = 30) {
    dailyProtocolStats(first: $first, orderBy: date, orderDirection: desc) {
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

export const GET_HOURLY_STATS = gql`
  query GetHourlyStats($first: Int = 24) {
    hourlyProtocolStats(first: $first, orderBy: timestamp, orderDirection: desc) {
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

// Protocol events query
export const GET_PROTOCOL_EVENTS = gql`
  query GetProtocolEvents($first: Int = 50, $type: String) {
    protocolEvents(
      first: $first
      orderBy: timestamp
      orderDirection: desc
      where: { type: $type }
    ) {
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

// Combined user dashboard query
export const GET_USER_DASHBOARD = gql`
  query GetUserDashboard($userAddress: String!) {
    user(id: $userAddress) {
      id
      stakedAmount
      totalRewardsClaimed
      totalStakes
      totalWithdraws
      lastStakeTimestamp
      pendingRewards
      stakes(first: 5, orderBy: timestamp, orderDirection: desc) {
        id
        amount
        timestamp
        currentRewardRate
        transactionHash
      }
      withdrawals(first: 5, orderBy: timestamp, orderDirection: desc) {
        id
        amount
        timestamp
        rewardsAccrued
        transactionHash
      }
      rewardClaims(first: 5, orderBy: timestamp, orderDirection: desc) {
        id
        amount
        timestamp
        transactionHash
      }
    }
    stakingProtocol(id: "staking-protocol") {
      totalStaked
      currentRewardRate
      totalUsers
    }
  }
`;