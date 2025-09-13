'use client';

import { useRecentStakes, useRecentWithdrawals, formatTokenAmount, formatTimestamp, shortenAddress } from '../lib/useSubgraph';

export function RecentActivity() {
  const { data: stakesData, loading: stakesLoading } = useRecentStakes(5);
  const { data: withdrawalsData, loading: withdrawalsLoading } = useRecentWithdrawals(5);

  const stakes = stakesData?.stakes || [];
  const withdrawals = withdrawalsData?.withdrawals || [];

  const isLoading = stakesLoading || withdrawalsLoading;

  // Combine and sort recent activity
  const recentActivity = [
    ...stakes.map(stake => ({
      ...stake,
      type: 'stake' as const,
      user: stake.user.id,
    })),
    ...withdrawals.map(withdrawal => ({
      ...withdrawal,
      type: 'withdrawal' as const,
      user: withdrawal.user.id,
    })),
  ].sort((a, b) => parseInt(b.timestamp) - parseInt(a.timestamp))
    .slice(0, 10);

  const getActivityIcon = (type: string) => {
    return type === 'stake' ? '📈' : '📤';
  };

  const getActivityColor = (type: string) => {
    return type === 'stake' 
      ? 'text-green-600 bg-green-50 border-green-200'
      : 'text-blue-600 bg-blue-50 border-blue-200';
  };

  if (isLoading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8" aria-busy="true">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Recent Activity</h2>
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
      aria-labelledby="recent-activity-title"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 id="recent-activity-title" className="text-2xl font-bold text-gray-800">
          Recent Activity
        </h2>
        <div className="text-sm text-gray-600">
          Live from The Graph
        </div>
      </div>

      {recentActivity.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4" aria-hidden="true">🕰️</div>
          <p className="text-gray-600 text-lg">No recent activity</p>
          <p className="text-gray-500 text-sm mt-2">
            Stake some tokens to see activity here
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {recentActivity.map((activity) => (
            <div
              key={activity.id}
              className={`p-4 rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 ${getActivityColor(activity.type)}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-2xl" aria-hidden="true">
                    {getActivityIcon(activity.type)}
                  </span>
                  <div>
                    <div className="font-medium text-sm">
                      <span className="capitalize">{activity.type}</span> by{' '}
                      <a
                        href={`https://sepolia.etherscan.io/address/${activity.user}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline font-mono"
                        aria-label={`View address ${activity.user} on Etherscan`}
                      >
                        {shortenAddress(activity.user)}
                      </a>
                    </div>
                    <div className="text-xs opacity-75">
                      {formatTimestamp(activity.timestamp)}
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-bold">
                    {formatTokenAmount(activity.amount)} STK
                  </div>
                  {activity.type === 'withdrawal' && 'rewardsAccrued' in activity && (
                    <div className="text-xs opacity-75">
                      +{formatTokenAmount(activity.rewardsAccrued)} rewards
                    </div>
                  )}
                  <div className="text-xs opacity-60">
                    APR: {(parseFloat(activity.currentRewardRate)).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 text-center">
        <div className="text-xs text-gray-500">
          Activity updates in real-time • Powered by The Graph subgraph
        </div>
      </div>
    </section>
  );
}