# Staking Contract Subgraph Integration Guide

## Overview

This guide covers the integration of The Graph subgraph with your Dynamic APR Staking Contract. The subgraph provides comprehensive indexing of all contract events and enables efficient querying of staking data.

## Features Added

### 📊 **Comprehensive Data Indexing**
- All staking contract events (stakes, withdrawals, rewards, etc.)
- User activity tracking and history
- Protocol-level statistics and metrics
- Daily and hourly aggregated data

### 🎯 **Smart Contract Integration**
- Configured for Sepolia testnet
- Contract address: `0x08895fa83481dfd002d602d423133f22591c25ff`
- Start block: `9158360` (deployment block)

### 📈 **Analytics & Metrics**
- Real-time APR tracking
- Total value locked (TVL) monitoring
- User engagement statistics
- Emergency withdrawal monitoring

## File Structure

```
subgraph/
├── schema.graphql          # GraphQL schema definitions
├── subgraph.yaml          # Subgraph manifest
├── package.json           # Node.js dependencies
├── deploy.sh              # Deployment script
├── README.md              # Subgraph documentation
├── .gitignore            # Git ignore rules
├── abis/
│   └── StakingContract.json
└── src/
    └── mapping.ts         # Event handlers
```

## Key Entities

### 🔄 **Core Entities**
- **StakingProtocol**: Global protocol statistics
- **User**: Individual user data and history
- **Stake**: Individual stake transactions
- **Withdrawal**: Withdrawal transactions
- **RewardClaim**: Reward claim events

### 📊 **Analytics Entities**
- **DailyProtocolStats**: Daily aggregated statistics
- **HourlyProtocolStats**: Hourly aggregated statistics
- **ProtocolEvent**: All protocol events with metadata

## Deployment Instructions

### 1. **Prerequisites**
```bash
# Install Graph CLI globally
npm install -g @graphprotocol/graph-cli

# Navigate to subgraph directory
cd subgraph
```

### 2. **Environment Setup**
```bash
# Set your Graph Studio deploy key
export GRAPH_DEPLOY_KEY=your_deploy_key_here
```

### 3. **Deploy Using Script**
```bash
# Run the automated deployment script
./deploy.sh
```

### 4. **Manual Deployment** (Alternative)
```bash
# Install dependencies
npm install

# Generate types
npm run codegen

# Build subgraph
npm run build

# Authenticate
graph auth --studio $GRAPH_DEPLOY_KEY

# Deploy
npm run deploy
```

## Frontend Integration Examples

### 📊 **Query User Statistics**
```graphql
query GetUserStats($userAddress: String!) {
  user(id: $userAddress) {
    stakedAmount
    totalRewardsClaimed
    totalStakes
    lastStakeTimestamp
    stakes(first: 10, orderBy: timestamp, orderDirection: desc) {
      amount
      timestamp
      currentRewardRate
    }
  }
}
```

### 📈 **Query Protocol Statistics**
```graphql
query GetProtocolStats {
  stakingProtocol(id: "staking-protocol") {
    totalStaked
    currentRewardRate
    totalUsers
    totalRewardsPaid
  }
}
```

### 📅 **Query Daily Statistics**
```graphql
query GetDailyStats($days: Int!) {
  dailyProtocolStats(first: $days, orderBy: date, orderDirection: desc) {
    date
    totalStaked
    dailyStakeVolume
    dailyWithdrawVolume
    averageRewardRate
    activeUsers
  }
}
```

## Integration with Existing Frontend

### 🔧 **Add to existing React app** (`staking-view/`)

1. **Install GraphQL client**:
```bash
cd staking-view
npm install @apollo/client graphql
```

2. **Configure Apollo Client** (add to `src/lib/apollo.ts`):
```typescript
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';

const httpLink = createHttpLink({
  uri: 'https://api.studio.thegraph.com/query/your-subgraph-id/staking-subgraph/version/latest'
});

export const apolloClient = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});
```

3. **Create hooks for queries** (add to `src/lib/useSubgraph.ts`):
```typescript
import { useQuery } from '@apollo/client';
import { gql } from '@apollo/client';

const GET_USER_STATS = gql`
  query GetUserStats($userAddress: String!) {
    user(id: $userAddress) {
      stakedAmount
      totalRewardsClaimed
      pendingRewards
      stakes(first: 5, orderBy: timestamp, orderDirection: desc) {
        amount
        timestamp
        currentRewardRate
      }
    }
  }
`;

export function useUserStats(userAddress?: string) {
  return useQuery(GET_USER_STATS, {
    variables: { userAddress: userAddress?.toLowerCase() },
    skip: !userAddress,
    pollInterval: 30000, // Poll every 30 seconds
  });
}
```

## Benefits

### 🚀 **Performance**
- Fast queries without RPC calls
- Efficient data aggregation
- Real-time updates via subscriptions

### 📊 **Analytics**
- Historical data tracking
- Statistical insights
- Performance monitoring

### 🔧 **Developer Experience**
- Type-safe GraphQL queries
- Rich data relationships
- Easy frontend integration

## Next Steps

1. **Deploy the subgraph** using the provided scripts
2. **Update frontend** to use subgraph queries instead of direct contract calls
3. **Add analytics dashboard** using the daily/hourly stats
4. **Implement real-time updates** using GraphQL subscriptions

## Support

For issues with subgraph deployment or integration:
- Check The Graph Studio dashboard
- Review subgraph logs
- Ensure contract address and start block are correct
- Verify all events are properly indexed