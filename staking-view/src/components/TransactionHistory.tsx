'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useContractEvents, useRealtimeContractEvents, type ContractEvent } from '../lib/useContractEvents';
import { formatTimeAgo } from '../lib/transactionHistory';

function formatEventType(type: ContractEvent['type']): string {
  switch (type) {
    case 'stake':
      return '🏦 Staked Tokens'
    case 'withdraw':
      return '💰 Withdrew Tokens'
    case 'claim':
      return '🎁 Claimed Rewards'
    case 'emergency_withdraw':
      return '🚨 Emergency Withdrawal'
    default:
      return '📄 Unknown Transaction'
  }
}

function getEventColor(type: ContractEvent['type']): string {
  switch (type) {
    case 'stake':
      return 'bg-green-100 text-green-700'
    case 'withdraw':
      return 'bg-blue-100 text-blue-700'
    case 'claim':
      return 'bg-purple-100 text-purple-700'
    case 'emergency_withdraw':
      return 'bg-red-100 text-red-700'
    default:
      return 'bg-gray-100 text-gray-700'
  }
}

function getEventIcon(type: ContractEvent['type']): string {
  switch (type) {
    case 'stake':
      return '🏦'
    case 'withdraw':
      return '💰'
    case 'claim':
      return '🎁'
    case 'emergency_withdraw':
      return '🚨'
    default:
      return '📄'
  }
}

export function TransactionHistory() {
  const [isOpen, setIsOpen] = useState(false);
  const { address } = useAccount();
  
  // Get historical events from blockchain
  const { events, isLoading, error, refetch } = useContractEvents(address);
  
  // Listen for real-time events
  const latestEvent = useRealtimeContractEvents();

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6">
        <button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white p-4 rounded-full shadow-lg transition-all duration-200 transform hover:scale-110"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">📜</span>
            {events.length > 0 && (
              <div className="bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
                {events.length}
              </div>
            )}
            {latestEvent && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            )}
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl border border-white/20 shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200/50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg">
              📜
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Transaction History
              </h2>
              <p className="text-gray-600">
                {isLoading ? 'Loading from blockchain...' : 'Your recent blockchain activities'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="w-10 h-10 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4">
              <div className="flex items-center gap-2 text-red-700">
                <span className="text-lg">⚠️</span>
                <span className="font-semibold">Error loading transactions</span>
              </div>
              <p className="text-red-600 text-sm mt-1">{error}</p>
              <button
                onClick={refetch}
                className="mt-2 text-sm bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded-lg transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Loading State */}
          {isLoading && !error && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4 animate-pulse">⏳</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">Loading Transactions</h3>
              <p className="text-gray-600">
                Fetching your transaction history from the blockchain...
              </p>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && events.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🏦</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">No Transactions Yet</h3>
              <p className="text-gray-600">
                Your transaction history will appear here after you start staking!
              </p>
            </div>
          )}

          {/* Transaction List */}
          {!isLoading && !error && events.length > 0 && (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="bg-gradient-to-r from-gray-50 to-white p-4 rounded-2xl border border-gray-200/50 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold ${getEventColor(event.type)}`}>
                        {getEventIcon(event.type)}
                      </div>
                      <div>
                        <div className="font-bold text-gray-800">
                          {formatEventType(event.type)}
                        </div>
                        <div className="text-gray-600">
                          {Number(event.amount).toFixed(4)} tokens
                        </div>
                        {/* Additional event details */}
                        {event.type === 'withdraw' && event.rewardsAccrued && (
                          <div className="text-xs text-purple-600">
                            + {Number(event.rewardsAccrued).toFixed(4)} rewards
                          </div>
                        )}
                        {event.type === 'emergency_withdraw' && event.penalty && (
                          <div className="text-xs text-red-600">
                            -{Number(event.penalty).toFixed(4)} penalty
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-700">
                        {formatTimeAgo(event.timestamp)}
                      </div>
                      <a
                        href={`https://sepolia.etherscan.io/tx/${event.transactionHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:text-blue-800 underline"
                      >
                        View on Explorer
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          {!isLoading && !error && events.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200/50">
              <button
                onClick={refetch}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200"
              >
                🔄 Refresh History
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}