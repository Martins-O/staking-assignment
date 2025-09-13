import { BaseError, ContractFunctionRevertedError } from 'viem'

export interface ErrorInfo {
  title: string
  message: string
  suggestion?: string
  severity: 'error' | 'warning' | 'info'
}

export function parseContractError(error: unknown): ErrorInfo {
  if (error instanceof BaseError) {
    const revertError = error.walk(err => err instanceof ContractFunctionRevertedError)
    
    if (revertError instanceof ContractFunctionRevertedError) {
      const reason = revertError.reason ?? ''
      
      // Parse specific contract errors
      switch (reason) {
        case 'Cannot stake 0':
          return {
            title: 'Invalid Stake Amount',
            message: 'You must stake more than 0 tokens.',
            suggestion: 'Enter a valid amount greater than 0.',
            severity: 'warning'
          }
          
        case 'Insufficient balance':
          return {
            title: 'Insufficient Token Balance',
            message: 'You don\'t have enough tokens in your wallet.',
            suggestion: 'Check your token balance or reduce the stake amount.',
            severity: 'error'
          }
          
        case 'Transfer failed':
          return {
            title: 'Transfer Failed',
            message: 'The token transfer was unsuccessful.',
            suggestion: 'Make sure you have approved the contract to spend your tokens and have sufficient balance.',
            severity: 'error'
          }
          
        case 'Cannot withdraw 0':
          return {
            title: 'Invalid Withdraw Amount',
            message: 'You must withdraw more than 0 tokens.',
            suggestion: 'Enter a valid amount greater than 0.',
            severity: 'warning'
          }
          
        case 'Insufficient staked amount':
          return {
            title: 'Insufficient Staked Balance',
            message: 'You don\'t have enough staked tokens for this withdrawal.',
            suggestion: 'Check your staked balance or reduce the withdrawal amount.',
            severity: 'error'
          }
          
        case 'Lock duration not met':
          return {
            title: 'Tokens Still Locked',
            message: 'Your tokens are still in the lock period and cannot be withdrawn yet.',
            suggestion: 'Wait for the lock period to end or use emergency withdraw (with penalty).',
            severity: 'warning'
          }
          
        case 'No rewards to claim':
          return {
            title: 'No Rewards Available',
            message: 'You don\'t have any pending rewards to claim.',
            suggestion: 'Stake tokens and wait for rewards to accumulate over time.',
            severity: 'info'
          }
          
        case 'No stake to withdraw':
          return {
            title: 'No Staked Tokens',
            message: 'You don\'t have any tokens staked for emergency withdrawal.',
            suggestion: 'Stake some tokens first before trying to withdraw.',
            severity: 'info'
          }
          
        case 'Invalid APR':
          return {
            title: 'Invalid APR Setting',
            message: 'The APR value must be greater than 0.',
            suggestion: 'Enter a valid APR percentage.',
            severity: 'error'
          }
          
        case 'Invalid duration':
          return {
            title: 'Invalid Lock Duration',
            message: 'The lock duration must be greater than 0.',
            suggestion: 'Enter a valid duration in days.',
            severity: 'error'
          }
          
        case 'Invalid reduction':
          return {
            title: 'Invalid Reduction Rate',
            message: 'The APR reduction rate must be greater than 0.',
            suggestion: 'Enter a valid reduction percentage.',
            severity: 'error'
          }
          
        case 'Invalid penalty':
          return {
            title: 'Invalid Penalty Rate',
            message: 'The emergency withdraw penalty must be between 0 and 100.',
            suggestion: 'Enter a penalty percentage between 0% and 100%.',
            severity: 'error'
          }
          
        case 'Cannot recover staking token':
          return {
            title: 'Cannot Recover Staking Token',
            message: 'The staking token cannot be recovered through this function.',
            suggestion: 'This is a security feature to protect staked funds.',
            severity: 'error'
          }
          
        case 'Pausable: paused':
          return {
            title: 'Protocol Paused',
            message: 'The staking protocol is currently paused.',
            suggestion: 'Wait for the protocol to be unpaused by the administrator.',
            severity: 'warning'
          }
          
        case 'Ownable: caller is not the owner':
          return {
            title: 'Access Denied',
            message: 'Only the contract owner can perform this action.',
            suggestion: 'Connect with the owner wallet to access admin functions.',
            severity: 'error'
          }
          
        default:
          // Handle generic contract errors
          if (reason.includes('insufficient allowance')) {
            return {
              title: 'Insufficient Allowance',
              message: 'You need to approve the contract to spend your tokens.',
              suggestion: 'Click the "Approve" button to allow the contract to use your tokens.',
              severity: 'warning'
            }
          }
          
          if (reason.includes('gas')) {
            return {
              title: 'Transaction Failed',
              message: 'The transaction failed due to gas issues.',
              suggestion: 'Try increasing the gas limit or check network congestion.',
              severity: 'error'
            }
          }
          
          return {
            title: 'Contract Error',
            message: reason || 'An unknown contract error occurred.',
            suggestion: 'Please try again or contact support if the issue persists.',
            severity: 'error'
          }
      }
    }
    
    // Handle other types of errors
    if (error.message.includes('User rejected')) {
      return {
        title: 'Transaction Rejected',
        message: 'You rejected the transaction in your wallet.',
        suggestion: 'Approve the transaction in your wallet to proceed.',
        severity: 'info'
      }
    }
    
    if (error.message.includes('insufficient funds')) {
      return {
        title: 'Insufficient Gas Funds',
        message: 'You don\'t have enough ETH to pay for gas fees.',
        suggestion: 'Add more ETH to your wallet to cover transaction costs.',
        severity: 'error'
      }
    }
    
    if (error.message.includes('network')) {
      return {
        title: 'Network Error',
        message: 'There was a problem connecting to the blockchain network.',
        suggestion: 'Check your internet connection and try again.',
        severity: 'error'
      }
    }
  }
  
  // Fallback for unknown errors
  return {
    title: 'Unexpected Error',
    message: error instanceof Error ? error.message : 'An unknown error occurred.',
    suggestion: 'Please try again or contact support if the issue persists.',
    severity: 'error'
  }
}

export function getErrorIcon(severity: ErrorInfo['severity']): string {
  switch (severity) {
    case 'error':
      return '❌'
    case 'warning':
      return '⚠️'
    case 'info':
      return 'ℹ️'
    default:
      return '❓'
  }
}

export function getErrorColor(severity: ErrorInfo['severity']): string {
  switch (severity) {
    case 'error':
      return 'text-red-600'
    case 'warning':
      return 'text-yellow-600'
    case 'info':
      return 'text-blue-600'
    default:
      return 'text-gray-600'
  }
}

export function getErrorBgColor(severity: ErrorInfo['severity']): string {
  switch (severity) {
    case 'error':
      return 'bg-red-50 border-red-200'
    case 'warning':
      return 'bg-yellow-50 border-yellow-200'
    case 'info':
      return 'bg-blue-50 border-blue-200'
    default:
      return 'bg-gray-50 border-gray-200'
  }
}