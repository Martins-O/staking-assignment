import { usePublicClient, useAccount } from 'wagmi'
import { useState, useEffect } from 'react'
import { formatEther, parseEther } from 'viem'
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI, ERC20_ABI } from './web3'

export interface GasEstimate {
  gasLimit: bigint
  gasPrice: bigint
  maxFeePerGas: bigint
  maxPriorityFeePerGas: bigint
  totalCostEth: string
  totalCostUsd?: string
  isLoading: boolean
  error?: string
}

export function useGasEstimation() {
  const publicClient = usePublicClient()
  const { address } = useAccount()
  const [ethPrice, setEthPrice] = useState<number | null>(null)

  // Fetch ETH price for USD conversion
  useEffect(() => {
    const fetchEthPrice = async () => {
      try {
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd')
        const data = await response.json()
        setEthPrice(data.ethereum.usd)
      } catch (error) {
        console.warn('Failed to fetch ETH price:', error)
      }
    }

    fetchEthPrice()
    const interval = setInterval(fetchEthPrice, 60000) // Update every minute
    return () => clearInterval(interval)
  }, [])

  const estimateGasForStake = async (amount: string): Promise<GasEstimate> => {
    if (!publicClient || !address || !amount) {
      throw new Error('Missing required parameters for gas estimation')
    }

    try {
      const gasPrice = await publicClient.getGasPrice()
      
      // Estimate gas for stake transaction
      const gasLimit = await publicClient.estimateContractGas({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: STAKING_CONTRACT_ABI,
        functionName: 'stake',
        args: [parseEther(amount)],
        account: address
      })

      // Get EIP-1559 fee data
      const feeData = await publicClient.estimateFeesPerGas()
      
      const totalCostWei = gasLimit * (feeData.maxFeePerGas || gasPrice)
      const totalCostEth = formatEther(totalCostWei)
      const totalCostUsd = ethPrice ? (parseFloat(totalCostEth) * ethPrice).toFixed(2) : undefined

      return {
        gasLimit,
        gasPrice,
        maxFeePerGas: feeData.maxFeePerGas || gasPrice,
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas || gasPrice,
        totalCostEth,
        totalCostUsd,
        isLoading: false
      }
    } catch (error) {
      throw new Error(`Gas estimation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const estimateGasForWithdraw = async (amount: string): Promise<GasEstimate> => {
    if (!publicClient || !address || !amount) {
      throw new Error('Missing required parameters for gas estimation')
    }

    try {
      const gasPrice = await publicClient.getGasPrice()
      
      const gasLimit = await publicClient.estimateContractGas({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: STAKING_CONTRACT_ABI,
        functionName: 'withdraw',
        args: [parseEther(amount)],
        account: address
      })

      const feeData = await publicClient.estimateFeesPerGas()
      
      const totalCostWei = gasLimit * (feeData.maxFeePerGas || gasPrice)
      const totalCostEth = formatEther(totalCostWei)
      const totalCostUsd = ethPrice ? (parseFloat(totalCostEth) * ethPrice).toFixed(2) : undefined

      return {
        gasLimit,
        gasPrice,
        maxFeePerGas: feeData.maxFeePerGas || gasPrice,
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas || gasPrice,
        totalCostEth,
        totalCostUsd,
        isLoading: false
      }
    } catch (error) {
      throw new Error(`Gas estimation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const estimateGasForClaim = async (): Promise<GasEstimate> => {
    if (!publicClient || !address) {
      throw new Error('Missing required parameters for gas estimation')
    }

    try {
      const gasPrice = await publicClient.getGasPrice()
      
      const gasLimit = await publicClient.estimateContractGas({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: STAKING_CONTRACT_ABI,
        functionName: 'claimRewards',
        account: address
      })

      const feeData = await publicClient.estimateFeesPerGas()
      
      const totalCostWei = gasLimit * (feeData.maxFeePerGas || gasPrice)
      const totalCostEth = formatEther(totalCostWei)
      const totalCostUsd = ethPrice ? (parseFloat(totalCostEth) * ethPrice).toFixed(2) : undefined

      return {
        gasLimit,
        gasPrice,
        maxFeePerGas: feeData.maxFeePerGas || gasPrice,
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas || gasPrice,
        totalCostEth,
        totalCostUsd,
        isLoading: false
      }
    } catch (error) {
      throw new Error(`Gas estimation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const estimateGasForEmergencyWithdraw = async (): Promise<GasEstimate> => {
    if (!publicClient || !address) {
      throw new Error('Missing required parameters for gas estimation')
    }

    try {
      const gasPrice = await publicClient.getGasPrice()
      
      const gasLimit = await publicClient.estimateContractGas({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: STAKING_CONTRACT_ABI,
        functionName: 'emergencyWithdraw',
        account: address
      })

      const feeData = await publicClient.estimateFeesPerGas()
      
      const totalCostWei = gasLimit * (feeData.maxFeePerGas || gasPrice)
      const totalCostEth = formatEther(totalCostWei)
      const totalCostUsd = ethPrice ? (parseFloat(totalCostEth) * ethPrice).toFixed(2) : undefined

      return {
        gasLimit,
        gasPrice,
        maxFeePerGas: feeData.maxFeePerGas || gasPrice,
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas || gasPrice,
        totalCostEth,
        totalCostUsd,
        isLoading: false
      }
    } catch (error) {
      throw new Error(`Gas estimation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const estimateGasForApprove = async (tokenAddress: string, amount: string): Promise<GasEstimate> => {
    if (!publicClient || !address || !tokenAddress || !amount) {
      throw new Error('Missing required parameters for gas estimation')
    }

    try {
      const gasPrice = await publicClient.getGasPrice()
      
      const gasLimit = await publicClient.estimateContractGas({
        address: tokenAddress as `0x${string}`,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [CONTRACT_ADDRESS as `0x${string}`, parseEther(amount)],
        account: address
      })

      const feeData = await publicClient.estimateFeesPerGas()
      
      const totalCostWei = gasLimit * (feeData.maxFeePerGas || gasPrice)
      const totalCostEth = formatEther(totalCostWei)
      const totalCostUsd = ethPrice ? (parseFloat(totalCostEth) * ethPrice).toFixed(2) : undefined

      return {
        gasLimit,
        gasPrice,
        maxFeePerGas: feeData.maxFeePerGas || gasPrice,
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas || gasPrice,
        totalCostEth,
        totalCostUsd,
        isLoading: false
      }
    } catch (error) {
      throw new Error(`Gas estimation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  return {
    estimateGasForStake,
    estimateGasForWithdraw,
    estimateGasForClaim,
    estimateGasForEmergencyWithdraw,
    estimateGasForApprove,
    ethPrice
  }
}

// Hook for real-time gas estimation
export function useRealtimeGasEstimate(
  action: 'stake' | 'withdraw' | 'claim' | 'emergency' | 'approve',
  params?: { amount?: string; tokenAddress?: string }
) {
  const amount = params?.amount
  const tokenAddress = params?.tokenAddress
  const [estimate, setEstimate] = useState<GasEstimate>({
    gasLimit: BigInt(0),
    gasPrice: BigInt(0),
    maxFeePerGas: BigInt(0),
    maxPriorityFeePerGas: BigInt(0),
    totalCostEth: '0',
    isLoading: true
  })

  const gasEstimation = useGasEstimation()

  useEffect(() => {
    if (!amount && (action === 'stake' || action === 'withdraw' || action === 'approve')) {
      setEstimate(prev => ({ ...prev, isLoading: false, error: 'Amount required for estimation' }))
      return
    }

    if (!tokenAddress && action === 'approve') {
      setEstimate(prev => ({ ...prev, isLoading: false, error: 'Token address required for approval estimation' }))
      return
    }

    const estimateGas = async () => {
      try {
        setEstimate(prev => ({ ...prev, isLoading: true, error: undefined }))

        let result: GasEstimate
        
        switch (action) {
          case 'stake':
            result = await gasEstimation.estimateGasForStake(params!.amount!)
            break
          case 'withdraw':
            result = await gasEstimation.estimateGasForWithdraw(params!.amount!)
            break
          case 'claim':
            result = await gasEstimation.estimateGasForClaim()
            break
          case 'emergency':
            result = await gasEstimation.estimateGasForEmergencyWithdraw()
            break
          case 'approve':
            result = await gasEstimation.estimateGasForApprove(params!.tokenAddress!, params!.amount!)
            break
          default:
            throw new Error('Invalid action for gas estimation')
        }

        setEstimate(result)
      } catch (error) {
        setEstimate(prev => ({
          ...prev,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Gas estimation failed'
        }))
      }
    }

    const timeoutId = setTimeout(estimateGas, 500) // Debounce by 500ms
    return () => clearTimeout(timeoutId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action, amount, tokenAddress, gasEstimation])

  return estimate
}