'use client'

import React from 'react'
import { GasEstimate } from '@/lib/gasEstimation'
import { statusIndicators, formatTokenAmount } from '@/lib/uiUtils'

interface GasEstimateDisplayProps {
  estimate: GasEstimate
  action: string
  compact?: boolean
}

export function GasEstimateDisplay({ estimate, action, compact = false }: GasEstimateDisplayProps) {
  if (estimate.isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <span className="animate-spin" aria-hidden="true">
          {statusIndicators.loading.emoji}
        </span>
        <span>Estimating gas costs...</span>
      </div>
    )
  }

  if (estimate.error) {
    return (
      <div className="flex items-center gap-2 text-sm text-red-600" role="alert">
        <span aria-hidden="true">{statusIndicators.error.emoji}</span>
        <span>Gas estimation failed: {estimate.error}</span>
      </div>
    )
  }

  const costEth = parseFloat(estimate.totalCostEth)
  const isHighCost = costEth > 0.01 // Warn if gas cost is > 0.01 ETH

  if (compact) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <span className="text-gray-600">Gas:</span>
        <span className={isHighCost ? 'text-yellow-600 font-semibold' : 'text-gray-700'}>
          {formatTokenAmount(estimate.totalCostEth, { decimals: 6, symbol: 'ETH' })}
          {estimate.totalCostUsd && (
            <span className="text-gray-500 ml-1">
              (${estimate.totalCostUsd})
            </span>
          )}
        </span>
        {isHighCost && (
          <span 
            className="text-yellow-500"
            aria-label="High gas cost warning"
            title="Gas cost is higher than usual"
          >
            {statusIndicators.warning.emoji}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-lg" aria-hidden="true">⛽</span>
        <h4 className="font-semibold text-gray-800">
          Gas Estimate for {action}
        </h4>
        {isHighCost && (
          <span 
            className="text-yellow-500"
            aria-label="High gas cost warning"
            title="Gas cost is higher than usual"
          >
            {statusIndicators.warning.emoji}
          </span>
        )}
      </div>
      
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-gray-600">Gas Limit:</span>
          <div className="font-mono">{estimate.gasLimit.toString()}</div>
        </div>
        
        <div>
          <span className="text-gray-600">Max Fee:</span>
          <div className="font-mono">
            {formatTokenAmount(
              (Number(estimate.maxFeePerGas) / 1e9).toString(), 
              { decimals: 2, symbol: 'gwei' }
            )}
          </div>
        </div>
        
        <div className="col-span-2 pt-2 border-t border-gray-200">
          <span className="text-gray-600">Total Cost:</span>
          <div className="flex items-center gap-2">
            <span className={`font-semibold ${isHighCost ? 'text-yellow-600' : 'text-gray-800'}`}>
              {formatTokenAmount(estimate.totalCostEth, { decimals: 6, symbol: 'ETH' })}
            </span>
            {estimate.totalCostUsd && (
              <span className="text-gray-600">
                ≈ ${estimate.totalCostUsd} USD
              </span>
            )}
          </div>
        </div>
      </div>
      
      {isHighCost && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-start gap-2 text-sm text-yellow-800">
            <span aria-hidden="true">{statusIndicators.warning.emoji}</span>
            <div>
              <div className="font-semibold">Higher than usual gas cost</div>
              <div>Network congestion may be causing higher fees. Consider waiting for lower gas prices.</div>
            </div>
          </div>
        </div>
      )}
      
      <div className="text-xs text-gray-500">
        Gas prices update automatically. Final cost may vary based on network conditions.
      </div>
    </div>
  )
}