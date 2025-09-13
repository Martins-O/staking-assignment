# Staking Contract Subgraph

A subgraph for indexing events from the Dynamic APR Staking Contract on Ethereum.

## Features

- Tracks all staking contract events (stakes, withdrawals, rewards, etc.)
- Provides comprehensive user and protocol statistics
- Daily and hourly aggregated data
- Real-time APR tracking
- Emergency withdrawal monitoring

## Setup

1. Install dependencies:
```bash
npm install
```

2. Update contract address and start block in `subgraph.yaml`

3. Generate types:
```bash
npm run codegen
```

4. Build the subgraph:
```bash
npm run build
```

## Deployment

### The Graph Studio (Hosted Service)

1. Create a subgraph on [The Graph Studio](https://thegraph.com/studio/)
2. Get your deploy key
3. Authenticate:
```bash
graph auth --studio YOUR_DEPLOY_KEY
```
4. Deploy:
```bash
npm run deploy
```

### Local Graph Node

1. Start a local graph node
2. Create the subgraph:
```bash
npm run create-local
```
3. Deploy locally:
```bash
npm run deploy-local
```

## Entities

- **StakingProtocol**: Global protocol statistics
- **User**: Individual user data and history
- **Stake**: Individual stake transactions
- **Withdrawal**: Withdrawal transactions
- **RewardClaim**: Reward claim events
- **EmergencyWithdrawal**: Emergency withdrawal events
- **RewardRateUpdate**: APR changes over time
- **ProtocolEvent**: All protocol events with metadata
- **DailyProtocolStats**: Daily aggregated statistics
- **HourlyProtocolStats**: Hourly aggregated statistics

## Example Queries

### Get User Statistics
```graphql
{
  user(id: "0x...") {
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

### Get Protocol Statistics
```graphql
{
  stakingProtocol(id: "staking-protocol") {
    totalStaked
    currentRewardRate
    totalUsers
    totalRewardsPaid
  }
}
```

### Get Daily Statistics
```graphql
{
  dailyProtocolStats(first: 30, orderBy: date, orderDirection: desc) {
    date
    totalStaked
    dailyStakeVolume
    dailyWithdrawVolume
    averageRewardRate
    activeUsers
  }
}
```

## Configuration

Update the following in `subgraph.yaml`:
- `source.address`: Deployed contract address
- `source.startBlock`: Contract deployment block
- `network`: Target network (mainnet, sepolia, etc.)