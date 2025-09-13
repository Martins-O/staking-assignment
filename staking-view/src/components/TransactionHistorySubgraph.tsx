'use client';

import { useState } from 'react';
import { useUserStakes, useUserWithdrawals, useUserRewardClaims, formatTokenAmount, formatTimestamp, shortenAddress } from '../lib/useSubgraph';

interface TransactionHistorySubgraphProps {
  address: string;
}

type TransactionType = 'all' | 'stakes' | 'withdrawals' | 'rewards';

export function TransactionHistorySubgraph({ address }: TransactionHistorySubgraphProps) {
  const [filter, setFilter] = useState<TransactionType>('all');
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  // Fetch data from subgraph
  const { data: stakesData, loading: stakesLoading } = useUserStakes(address, itemsPerPage, currentPage * itemsPerPage);
  const { data: withdrawalsData, loading: withdrawalsLoading } = useUserWithdrawals(address, itemsPerPage, currentPage * itemsPerPage);
  const { data: rewardsData, loading: rewardsLoading } = useUserRewardClaims(address, itemsPerPage, currentPage * itemsPerPage);

  const stakes = stakesData?.user?.stakes || [];
  const withdrawals = withdrawalsData?.user?.withdrawals || [];
  const rewards = rewardsData?.user?.rewardClaims || [];

  const isLoading = stakesLoading || withdrawalsLoading || rewardsLoading;

  // Combine and sort all transactions
  const allTransactions = [
    ...stakes.map(stake => ({
      ...stake,
      type: 'stake' as const,
      displayAmount: formatTokenAmount(stake.amount),
      displayTime: formatTimestamp(stake.timestamp),
    })),
    ...withdrawals.map(withdrawal => ({
      ...withdrawal,
      type: 'withdrawal' as const,
      displayAmount: formatTokenAmount(withdrawal.amount),
      displayTime: formatTimestamp(withdrawal.timestamp),
      rewardsAccrued: formatTokenAmount(withdrawal.rewardsAccrued),
    })),
    ...rewards.map(reward => ({
      ...reward,
      type: 'reward' as const,
      displayAmount: formatTokenAmount(reward.amount),
      displayTime: formatTimestamp(reward.timestamp),
    })),
  ].sort((a, b) => parseInt(b.timestamp) - parseInt(a.timestamp));

  // Filter transactions based on selected filter
  const filteredTransactions = filter === 'all' 
    ? allTransactions 
    : allTransactions.filter(tx => {
        if (filter === 'stakes') return tx.type === 'stake';
        if (filter === 'withdrawals') return tx.type === 'withdrawal';
        if (filter === 'rewards') return tx.type === 'reward';
        return true;
      });

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'stake': return '📈';
      case 'withdrawal': return '📤';
      case 'reward': return '🎁';
      default: return '📋';
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'stake': return 'text-green-600 bg-green-50 border-green-200';
      case 'withdrawal': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'reward': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8" aria-busy="true">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Transaction History</h2>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section 
      className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8"
      aria-labelledby="transaction-history-title"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 id="transaction-history-title" className="text-2xl font-bold text-gray-800">
          Transaction History
        </h2>
        <div className="text-sm text-gray-600">
          Powered by The Graph
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6" role="tablist">
        {[
          { key: 'all', label: 'All', count: allTransactions.length },
          { key: 'stakes', label: 'Stakes', count: stakes.length },
          { key: 'withdrawals', label: 'Withdrawals', count: withdrawals.length },
          { key: 'rewards', label: 'Rewards', count: rewards.length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setFilter(tab.key as TransactionType);
              setCurrentPage(0);
            }}
            className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
              filter === tab.key
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white/60 text-gray-700 hover:bg-white/80 border border-gray-200'
            }`}
            role="tab"
            aria-selected={filter === tab.key}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Transaction List */}
      {filteredTransactions.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4" aria-hidden="true">📋</div>
          <p className="text-gray-600 text-lg">No transactions found</p>
          <p className="text-gray-500 text-sm mt-2">
            {filter === 'all' ? 'Start staking to see your transaction history' : `No ${filter} transactions yet`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTransactions.map((tx) => (
            <div
              key={tx.id}
              className={`p-6 rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 ${getTransactionColor(tx.type)}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-2xl" aria-hidden="true">
                    {getTransactionIcon(tx.type)}
                  </span>
                  <div>
                    <div className="font-bold text-lg capitalize">
                      {tx.type === 'reward' ? 'Reward Claim' : tx.type}
                    </div>
                    <div className="text-sm opacity-75">
                      {tx.displayTime}
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-bold text-lg">
                    {tx.displayAmount} STK
                  </div>
                  {tx.type === 'withdrawal' && 'rewardsAccrued' in tx && (
                    <div className="text-sm opacity-75">
                      +{tx.rewardsAccrued} rewards
                    </div>
                  )}
                  <div className="text-xs opacity-60 mt-1">
                    <a
                      href={`https://sepolia.etherscan.io/tx/${tx.transactionHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                      aria-label={`View transaction ${shortenAddress(tx.transactionHash)} on Etherscan`}
                    >
                      {shortenAddress(tx.transactionHash)}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination would go here if needed */}
      {filteredTransactions.length >= itemsPerPage && (
        <div className="flex justify-center mt-6">
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
              disabled={currentPage === 0}
              className="px-4 py-2 rounded-xl bg-white/60 text-gray-700 hover:bg-white/80 border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-4 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
              Page {currentPage + 1}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-4 py-2 rounded-xl bg-white/60 text-gray-700 hover:bg-white/80 border border-gray-200"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}