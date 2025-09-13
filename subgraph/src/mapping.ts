import { BigInt, Bytes, Address } from '@graphprotocol/graph-ts';
import {
  Staked,
  Withdrawn,
  RewardsClaimed,
  EmergencyWithdrawn,
  RewardRateUpdated,
  StakingInitialized,
  StakingPaused,
  StakingUnpaused,
  TokenRecovered,
} from "../generated/StakingContract/StakingContract";
import {
  StakingProtocol,
  User,
  Stake,
  Withdrawal,
  RewardClaim,
  EmergencyWithdrawal,
  RewardRateUpdate,
  ProtocolEvent,
  DailyProtocolStats,
  HourlyProtocolStats,
} from "../generated/schema";

const PROTOCOL_ID = "staking-protocol";
const SECONDS_PER_DAY = BigInt.fromI32(86400);
const SECONDS_PER_HOUR = BigInt.fromI32(3600);

function getOrCreateProtocol(): StakingProtocol {
  let protocol = StakingProtocol.load(PROTOCOL_ID);
  if (!protocol) {
    protocol = new StakingProtocol(PROTOCOL_ID);
    protocol.stakingToken = Bytes.empty();
    protocol.totalStaked = BigInt.zero();
    protocol.currentRewardRate = BigInt.zero();
    protocol.totalUsers = BigInt.zero();
    protocol.totalRewardsPaid = BigInt.zero();
    protocol.createdAt = BigInt.zero();
    protocol.updatedAt = BigInt.zero();
  }
  return protocol;
}

function getOrCreateUser(address: Address, timestamp: BigInt): User {
  let user = User.load(address.toHex());
  if (!user) {
    user = new User(address.toHex());
    user.stakedAmount = BigInt.zero();
    user.totalRewardsClaimed = BigInt.zero();
    user.totalStakes = BigInt.zero();
    user.totalWithdraws = BigInt.zero();
    user.lastStakeTimestamp = BigInt.zero();
    user.pendingRewards = BigInt.zero();
    user.createdAt = timestamp;
    user.updatedAt = timestamp;
    
    // Increment total users in protocol
    let protocol = getOrCreateProtocol();
    protocol.totalUsers = protocol.totalUsers.plus(BigInt.fromI32(1));
    protocol.save();
  }
  return user;
}

function createProtocolEvent(
  eventType: string,
  timestamp: BigInt,
  blockNumber: BigInt,
  transactionHash: Bytes,
  user: Address | null = null,
  amount: BigInt | null = null
): void {
  let id = transactionHash.toHex() + "-" + blockNumber.toString();
  let event = new ProtocolEvent(id);
  event.type = eventType;
  event.timestamp = timestamp;
  event.blockNumber = blockNumber;
  event.transactionHash = transactionHash;
  if (user) {
    event.user = user;
  }
  if (amount) {
    event.amount = amount;
  }
  event.save();
}

function updateDailyStats(timestamp: BigInt, eventType: string, amount: BigInt | null = null): void {
  let dayId = timestamp.div(SECONDS_PER_DAY);
  let id = dayId.toString();
  let dailyStats = DailyProtocolStats.load(id);
  
  if (!dailyStats) {
    dailyStats = new DailyProtocolStats(id);
    dailyStats.date = dayId.times(SECONDS_PER_DAY);
    dailyStats.totalStaked = BigInt.zero();
    dailyStats.totalUsers = BigInt.zero();
    dailyStats.dailyStakeVolume = BigInt.zero();
    dailyStats.dailyWithdrawVolume = BigInt.zero();
    dailyStats.dailyRewardsClaimed = BigInt.zero();
    dailyStats.averageRewardRate = BigInt.zero();
    dailyStats.newUsers = BigInt.zero();
    dailyStats.activeUsers = BigInt.zero();
  }
  
  let protocol = getOrCreateProtocol();
  dailyStats.totalStaked = protocol.totalStaked;
  dailyStats.totalUsers = protocol.totalUsers;
  dailyStats.averageRewardRate = protocol.currentRewardRate;
  
  if (eventType == "STAKE" && amount) {
    dailyStats.dailyStakeVolume = dailyStats.dailyStakeVolume.plus(amount);
  } else if (eventType == "WITHDRAW" && amount) {
    dailyStats.dailyWithdrawVolume = dailyStats.dailyWithdrawVolume.plus(amount);
  } else if (eventType == "REWARD_CLAIM" && amount) {
    dailyStats.dailyRewardsClaimed = dailyStats.dailyRewardsClaimed.plus(amount);
  }
  
  dailyStats.save();
}

function updateHourlyStats(timestamp: BigInt, eventType: string, amount: BigInt | null = null): void {
  let hourId = timestamp.div(SECONDS_PER_HOUR);
  let id = hourId.toString();
  let hourlyStats = HourlyProtocolStats.load(id);
  
  if (!hourlyStats) {
    hourlyStats = new HourlyProtocolStats(id);
    hourlyStats.timestamp = hourId.times(SECONDS_PER_HOUR);
    hourlyStats.totalStaked = BigInt.zero();
    hourlyStats.currentRewardRate = BigInt.zero();
    hourlyStats.hourlyStakeVolume = BigInt.zero();
    hourlyStats.hourlyWithdrawVolume = BigInt.zero();
    hourlyStats.hourlyRewardsClaimed = BigInt.zero();
    hourlyStats.activeUsers = BigInt.zero();
  }
  
  let protocol = getOrCreateProtocol();
  hourlyStats.totalStaked = protocol.totalStaked;
  hourlyStats.currentRewardRate = protocol.currentRewardRate;
  
  if (eventType == "STAKE" && amount) {
    hourlyStats.hourlyStakeVolume = hourlyStats.hourlyStakeVolume.plus(amount);
  } else if (eventType == "WITHDRAW" && amount) {
    hourlyStats.hourlyWithdrawVolume = hourlyStats.hourlyWithdrawVolume.plus(amount);
  } else if (eventType == "REWARD_CLAIM" && amount) {
    hourlyStats.hourlyRewardsClaimed = hourlyStats.hourlyRewardsClaimed.plus(amount);
  }
  
  hourlyStats.save();
}

export function handleStaked(event: Staked): void {
  let protocol = getOrCreateProtocol();
  let user = getOrCreateUser(event.params.user, event.block.timestamp);
  
  // Create stake entity
  let stakeId = event.transaction.hash.toHex() + "-" + event.logIndex.toString();
  let stake = new Stake(stakeId);
  stake.user = user.id;
  stake.amount = event.params.amount;
  stake.timestamp = event.params.timestamp;
  stake.newTotalStaked = event.params.newTotalStaked;
  stake.currentRewardRate = event.params.currentRewardRate;
  stake.blockNumber = event.block.number;
  stake.transactionHash = event.transaction.hash;
  stake.save();
  
  // Update user
  user.stakedAmount = user.stakedAmount.plus(event.params.amount);
  user.totalStakes = user.totalStakes.plus(BigInt.fromI32(1));
  user.lastStakeTimestamp = event.params.timestamp;
  user.updatedAt = event.block.timestamp;
  user.save();
  
  // Update protocol
  protocol.totalStaked = event.params.newTotalStaked;
  protocol.currentRewardRate = event.params.currentRewardRate;
  protocol.updatedAt = event.block.timestamp;
  protocol.save();
  
  // Create protocol event
  createProtocolEvent(
    "STAKE",
    event.block.timestamp,
    event.block.number,
    event.transaction.hash,
    event.params.user,
    event.params.amount
  );
  
  // Update stats
  updateDailyStats(event.block.timestamp, "STAKE", event.params.amount);
  updateHourlyStats(event.block.timestamp, "STAKE", event.params.amount);
}

export function handleWithdrawn(event: Withdrawn): void {
  let protocol = getOrCreateProtocol();
  let user = getOrCreateUser(event.params.user, event.block.timestamp);
  
  // Create withdrawal entity
  let withdrawalId = event.transaction.hash.toHex() + "-" + event.logIndex.toString();
  let withdrawal = new Withdrawal(withdrawalId);
  withdrawal.user = user.id;
  withdrawal.amount = event.params.amount;
  withdrawal.timestamp = event.params.timestamp;
  withdrawal.newTotalStaked = event.params.newTotalStaked;
  withdrawal.currentRewardRate = event.params.currentRewardRate;
  withdrawal.rewardsAccrued = event.params.rewardsAccrued;
  withdrawal.blockNumber = event.block.number;
  withdrawal.transactionHash = event.transaction.hash;
  withdrawal.save();
  
  // Update user
  user.stakedAmount = user.stakedAmount.minus(event.params.amount);
  user.totalWithdraws = user.totalWithdraws.plus(BigInt.fromI32(1));
  user.pendingRewards = event.params.rewardsAccrued;
  user.updatedAt = event.block.timestamp;
  user.save();
  
  // Update protocol
  protocol.totalStaked = event.params.newTotalStaked;
  protocol.currentRewardRate = event.params.currentRewardRate;
  protocol.updatedAt = event.block.timestamp;
  protocol.save();
  
  // Create protocol event
  createProtocolEvent(
    "WITHDRAW",
    event.block.timestamp,
    event.block.number,
    event.transaction.hash,
    event.params.user,
    event.params.amount
  );
  
  // Update stats
  updateDailyStats(event.block.timestamp, "WITHDRAW", event.params.amount);
  updateHourlyStats(event.block.timestamp, "WITHDRAW", event.params.amount);
}

export function handleRewardsClaimed(event: RewardsClaimed): void {
  let protocol = getOrCreateProtocol();
  let user = getOrCreateUser(event.params.user, event.block.timestamp);
  
  // Create reward claim entity
  let claimId = event.transaction.hash.toHex() + "-" + event.logIndex.toString();
  let claim = new RewardClaim(claimId);
  claim.user = user.id;
  claim.amount = event.params.amount;
  claim.timestamp = event.params.timestamp;
  claim.newPendingRewards = event.params.newPendingRewards;
  claim.totalStaked = event.params.totalStaked;
  claim.blockNumber = event.block.number;
  claim.transactionHash = event.transaction.hash;
  claim.save();
  
  // Update user
  user.totalRewardsClaimed = user.totalRewardsClaimed.plus(event.params.amount);
  user.pendingRewards = event.params.newPendingRewards;
  user.updatedAt = event.block.timestamp;
  user.save();
  
  // Update protocol
  protocol.totalRewardsPaid = protocol.totalRewardsPaid.plus(event.params.amount);
  protocol.updatedAt = event.block.timestamp;
  protocol.save();
  
  // Create protocol event
  createProtocolEvent(
    "REWARD_CLAIM",
    event.block.timestamp,
    event.block.number,
    event.transaction.hash,
    event.params.user,
    event.params.amount
  );
  
  // Update stats
  updateDailyStats(event.block.timestamp, "REWARD_CLAIM", event.params.amount);
  updateHourlyStats(event.block.timestamp, "REWARD_CLAIM", event.params.amount);
}

export function handleEmergencyWithdrawn(event: EmergencyWithdrawn): void {
  let protocol = getOrCreateProtocol();
  let user = getOrCreateUser(event.params.user, event.block.timestamp);
  
  // Create emergency withdrawal entity
  let emergencyId = event.transaction.hash.toHex() + "-" + event.logIndex.toString();
  let emergency = new EmergencyWithdrawal(emergencyId);
  emergency.user = user.id;
  emergency.amount = event.params.amount;
  emergency.penalty = event.params.penalty;
  emergency.timestamp = event.params.timestamp;
  emergency.newTotalStaked = event.params.newTotalStaked;
  emergency.blockNumber = event.block.number;
  emergency.transactionHash = event.transaction.hash;
  emergency.save();
  
  // Update user (emergency withdrawal resets stake to 0)
  user.stakedAmount = BigInt.zero();
  user.pendingRewards = BigInt.zero();
  user.updatedAt = event.block.timestamp;
  user.save();
  
  // Update protocol
  protocol.totalStaked = event.params.newTotalStaked;
  protocol.updatedAt = event.block.timestamp;
  protocol.save();
  
  // Create protocol event
  createProtocolEvent(
    "EMERGENCY_WITHDRAW",
    event.block.timestamp,
    event.block.number,
    event.transaction.hash,
    event.params.user,
    event.params.amount
  );
  
  // Update stats
  updateDailyStats(event.block.timestamp, "EMERGENCY_WITHDRAW", event.params.amount);
  updateHourlyStats(event.block.timestamp, "EMERGENCY_WITHDRAW", event.params.amount);
}

export function handleRewardRateUpdated(event: RewardRateUpdated): void {
  let protocol = getOrCreateProtocol();
  
  // Create reward rate update entity
  let updateId = event.transaction.hash.toHex() + "-" + event.logIndex.toString();
  let rateUpdate = new RewardRateUpdate(updateId);
  rateUpdate.oldRate = event.params.oldRate;
  rateUpdate.newRate = event.params.newRate;
  rateUpdate.timestamp = event.params.timestamp;
  rateUpdate.totalStaked = event.params.totalStaked;
  rateUpdate.blockNumber = event.block.number;
  rateUpdate.transactionHash = event.transaction.hash;
  rateUpdate.save();
  
  // Update protocol
  protocol.currentRewardRate = event.params.newRate;
  protocol.totalStaked = event.params.totalStaked;
  protocol.updatedAt = event.block.timestamp;
  protocol.save();
  
  // Create protocol event
  createProtocolEvent(
    "RATE_UPDATE",
    event.block.timestamp,
    event.block.number,
    event.transaction.hash,
    null,
    null
  );
  
  // Update stats
  updateDailyStats(event.block.timestamp, "RATE_UPDATE");
  updateHourlyStats(event.block.timestamp, "RATE_UPDATE");
}

export function handleStakingInitialized(event: StakingInitialized): void {
  let protocol = getOrCreateProtocol();
  
  // Initialize protocol
  protocol.stakingToken = event.params.stakingToken;
  protocol.currentRewardRate = event.params.initialRewardRate;
  protocol.createdAt = event.params.timestamp;
  protocol.updatedAt = event.block.timestamp;
  protocol.save();
  
  // Create protocol event
  createProtocolEvent(
    "INITIALIZED",
    event.block.timestamp,
    event.block.number,
    event.transaction.hash,
    null,
    null
  );
}

export function handleStakingPaused(event: StakingPaused): void {
  // Create protocol event
  createProtocolEvent(
    "PAUSE",
    event.block.timestamp,
    event.block.number,
    event.transaction.hash,
    null,
    null
  );
}

export function handleStakingUnpaused(event: StakingUnpaused): void {
  // Create protocol event
  createProtocolEvent(
    "UNPAUSE",
    event.block.timestamp,
    event.block.number,
    event.transaction.hash,
    null,
    null
  );
}

export function handleTokenRecovered(event: TokenRecovered): void {
  // Create protocol event
  createProtocolEvent(
    "TOKEN_RECOVERED",
    event.block.timestamp,
    event.block.number,
    event.transaction.hash,
    null,
    event.params.amount
  );
}