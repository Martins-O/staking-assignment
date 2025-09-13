import { useEffect, useState } from 'react'
import { usePublicClient, useAccount } from 'wagmi'
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI } from './web3'
import { formatEther } from 'viem'

export interface ContractEvent {
  id: string
  type: 'stake' | 'withdraw' | 'claim' | 'emergency_withdraw'
  user: string
  amount: string
  timestamp: number
  transactionHash: string
  blockNumber: bigint
  rewardsAccrued?: string
  penalty?: string
  newTotalStaked?: string
  currentRewardRate?: string
}

export function useContractEvents(userAddress?: string) {
  const [events, setEvents] = useState<ContractEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const publicClient = usePublicClient()
  const { address } = useAccount()

  const targetAddress = userAddress || address

  useEffect(() => {
    if (!publicClient || !targetAddress) {
      setIsLoading(false)
      return
    }

    const fetchEvents = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Fetch events from the last 1000 blocks (adjust as needed)
        const currentBlock = await publicClient.getBlockNumber()
        const fromBlock = currentBlock - BigInt(1000)

        // Fetch all user-related events
        const [stakedEvents, withdrawnEvents, claimedEvents, emergencyEvents] = await Promise.all([
          // Staked events
          publicClient.getLogs({
            address: CONTRACT_ADDRESS as `0x${string}`,
            event: {
              type: 'event',
              name: 'Staked',
              inputs: [
                { type: 'address', indexed: true, name: 'user' },
                { type: 'uint256', indexed: false, name: 'amount' },
                { type: 'uint256', indexed: false, name: 'timestamp' },
                { type: 'uint256', indexed: false, name: 'newTotalStaked' },
                { type: 'uint256', indexed: false, name: 'currentRewardRate' }
              ]
            } as const,
            args: {
              user: targetAddress as `0x${string}`
            },
            fromBlock,
            toBlock: 'latest'
          }),

          // Withdrawn events
          publicClient.getLogs({
            address: CONTRACT_ADDRESS as `0x${string}`,
            event: {
              type: 'event',
              name: 'Withdrawn',
              inputs: [
                { type: 'address', indexed: true, name: 'user' },
                { type: 'uint256', indexed: false, name: 'amount' },
                { type: 'uint256', indexed: false, name: 'timestamp' },
                { type: 'uint256', indexed: false, name: 'newTotalStaked' },
                { type: 'uint256', indexed: false, name: 'currentRewardRate' },
                { type: 'uint256', indexed: false, name: 'rewardsAccrued' }
              ]
            } as const,
            args: {
              user: targetAddress as `0x${string}`
            },
            fromBlock,
            toBlock: 'latest'
          }),

          // RewardsClaimed events
          publicClient.getLogs({
            address: CONTRACT_ADDRESS as `0x${string}`,
            event: {
              type: 'event',
              name: 'RewardsClaimed',
              inputs: [
                { type: 'address', indexed: true, name: 'user' },
                { type: 'uint256', indexed: false, name: 'amount' },
                { type: 'uint256', indexed: false, name: 'timestamp' },
                { type: 'uint256', indexed: false, name: 'newPendingRewards' },
                { type: 'uint256', indexed: false, name: 'totalStaked' }
              ]
            } as const,
            args: {
              user: targetAddress as `0x${string}`
            },
            fromBlock,
            toBlock: 'latest'
          }),

          // EmergencyWithdrawn events
          publicClient.getLogs({
            address: CONTRACT_ADDRESS as `0x${string}`,
            event: {
              type: 'event',
              name: 'EmergencyWithdrawn',
              inputs: [
                { type: 'address', indexed: true, name: 'user' },
                { type: 'uint256', indexed: false, name: 'amount' },
                { type: 'uint256', indexed: false, name: 'penalty' },
                { type: 'uint256', indexed: false, name: 'timestamp' },
                { type: 'uint256', indexed: false, name: 'newTotalStaked' }
              ]
            } as const,
            args: {
              user: targetAddress as `0x${string}`
            },
            fromBlock,
            toBlock: 'latest'
          })
        ])

        // Process and combine all events
        const processedEvents: ContractEvent[] = []

        // Process staked events
        stakedEvents.forEach((log) => {
          const args = log.args as { user: string; amount: bigint; timestamp: bigint; newTotalStaked: bigint; currentRewardRate: bigint }
          processedEvents.push({
            id: `stake-${log.transactionHash}-${log.logIndex}`,
            type: 'stake',
            user: args.user,
            amount: formatEther(args.amount),
            timestamp: Number(args.timestamp) * 1000, // Convert to milliseconds
            transactionHash: log.transactionHash,
            blockNumber: log.blockNumber,
            newTotalStaked: formatEther(args.newTotalStaked),
            currentRewardRate: args.currentRewardRate.toString()
          })
        })

        // Process withdrawn events
        withdrawnEvents.forEach((log) => {
          const args = log.args as { user: string; amount: bigint; timestamp: bigint; newTotalStaked: bigint; currentRewardRate: bigint; rewardsAccrued: bigint }
          processedEvents.push({
            id: `withdraw-${log.transactionHash}-${log.logIndex}`,
            type: 'withdraw',
            user: args.user,
            amount: formatEther(args.amount),
            timestamp: Number(args.timestamp) * 1000,
            transactionHash: log.transactionHash,
            blockNumber: log.blockNumber,
            rewardsAccrued: formatEther(args.rewardsAccrued),
            newTotalStaked: formatEther(args.newTotalStaked),
            currentRewardRate: args.currentRewardRate.toString()
          })
        })

        // Process claimed events
        claimedEvents.forEach((log) => {
          const args = log.args as { user: string; amount: bigint; timestamp: bigint; newPendingRewards: bigint; totalStaked: bigint }
          processedEvents.push({
            id: `claim-${log.transactionHash}-${log.logIndex}`,
            type: 'claim',
            user: args.user,
            amount: formatEther(args.amount),
            timestamp: Number(args.timestamp) * 1000,
            transactionHash: log.transactionHash,
            blockNumber: log.blockNumber
          })
        })

        // Process emergency withdrawn events
        emergencyEvents.forEach((log) => {
          const args = log.args as { user: string; amount: bigint; penalty: bigint; timestamp: bigint; newTotalStaked: bigint }
          processedEvents.push({
            id: `emergency-${log.transactionHash}-${log.logIndex}`,
            type: 'emergency_withdraw',
            user: args.user,
            amount: formatEther(args.amount),
            timestamp: Number(args.timestamp) * 1000,
            transactionHash: log.transactionHash,
            blockNumber: log.blockNumber,
            penalty: formatEther(args.penalty),
            newTotalStaked: formatEther(args.newTotalStaked)
          })
        })

        // Sort events by timestamp (newest first)
        processedEvents.sort((a, b) => b.timestamp - a.timestamp)
        setEvents(processedEvents)

      } catch (err) {
        console.error('Error fetching contract events:', err)
        setError('Failed to fetch transaction history from blockchain')
      } finally {
        setIsLoading(false)
      }
    }

    fetchEvents()

    // Set up interval to refetch events periodically
    const interval = setInterval(fetchEvents, 30000) // Refresh every 30 seconds

    return () => clearInterval(interval)

  }, [publicClient, targetAddress])

  return {
    events,
    isLoading,
    error,
    refetch: () => {
      if (publicClient && targetAddress) {
        // Re-trigger the effect by updating a state value
        setEvents([])
        setIsLoading(true)
      }
    }
  }
}

// Hook for listening to real-time events
export function useRealtimeContractEvents() {
  const [latestEvent, setLatestEvent] = useState<ContractEvent | null>(null)
  const publicClient = usePublicClient()

  useEffect(() => {
    if (!publicClient) return

    // Listen to new events in real-time
    const unwatch = publicClient.watchEvent({
      address: CONTRACT_ADDRESS as `0x${string}`,
      events: STAKING_CONTRACT_ABI.filter(item => item.type === 'event'),
      onLogs: (logs) => {
        logs.forEach((log) => {
          const args = log.args as Record<string, unknown>
          let eventType: ContractEvent['type']
          let amount: string
          let timestamp: number

          switch (log.eventName) {
            case 'Staked':
              eventType = 'stake'
              amount = formatEther(args.amount as bigint)
              timestamp = Number(args.timestamp as bigint) * 1000
              break
            case 'Withdrawn':
              eventType = 'withdraw'
              amount = formatEther(args.amount as bigint)
              timestamp = Number(args.timestamp as bigint) * 1000
              break
            case 'RewardsClaimed':
              eventType = 'claim'
              amount = formatEther(args.amount as bigint)
              timestamp = Number(args.timestamp as bigint) * 1000
              break
            case 'EmergencyWithdrawn':
              eventType = 'emergency_withdraw'
              amount = formatEther(args.amount as bigint)
              timestamp = Number(args.timestamp as bigint) * 1000
              break
            default:
              return
          }

          const event: ContractEvent = {
            id: `${eventType}-${log.transactionHash}-${log.logIndex}`,
            type: eventType,
            user: args.user as string,
            amount,
            timestamp,
            transactionHash: log.transactionHash,
            blockNumber: log.blockNumber
          }

          setLatestEvent(event)
        })
      }
    })

    return unwatch
  }, [publicClient])

  return latestEvent
}