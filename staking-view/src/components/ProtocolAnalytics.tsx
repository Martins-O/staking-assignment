'use client';

import { useState } from 'react';
import { useProtocolStats, useDailyStats, useRewardRateHistory, formatTokenAmount, formatPercentage, formatTimestamp } from '../lib/useSubgraph';

export function ProtocolAnalytics() {
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d'>('30d');
  
  const { data: protocolData, loading: protocolLoading } = useProtocolStats();
  const { data: dailyData, loading: dailyLoading } = useDailyStats(
    timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90
  );
  const { data: rateData, loading: rateLoading } = useRewardRateHistory(50);

  const protocol = protocolData?.stakingProtocol;
  const dailyStats = dailyData?.dailyProtocolStats || [];
  const rateHistory = rateData?.rewardRateUpdates || [];

  const isLoading = protocolLoading || dailyLoading || rateLoading;

  // Calculate analytics
  const totalVolume = dailyStats.reduce((acc, day) => 
    acc + parseFloat(day.dailyStakeVolume), 0
  );
  
  const totalRewardsPaid = dailyStats.reduce((acc, day) => 
    acc + parseFloat(day.dailyRewardsClaimed), 0
  );

  const averageAPR = dailyStats.length > 0 
    ? dailyStats.reduce((acc, day) => acc + parseFloat(day.averageRewardRate), 0) / dailyStats.length
    : 0;

  const peakUsers = Math.max(...dailyStats.map(day => parseInt(day.activeUsers)), 0);

  if (isLoading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8" aria-busy="true">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Protocol Analytics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section 
      className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl p-8"
      aria-labelledby="protocol-analytics-title"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 id="protocol-analytics-title" className="text-2xl font-bold text-gray-800">
          Protocol Analytics
        </h2>
        <div className="flex gap-2">
          {(['7d', '30d', '90d'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setTimeframe(period)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                timeframe === period
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Value Locked */}
        <div className="bg-gradient-to-r from-green-400 to-blue-500 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl" aria-hidden="true">💰</span>
            <span className="font-medium">Total Value Locked</span>
          </div>
          <div className="text-2xl font-bold">
            {protocol ? formatTokenAmount(protocol.totalStaked) : '0'} STK
          </div>
        </div>

        {/* Current APR */}
        <div className="bg-gradient-to-r from-purple-400 to-pink-500 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl" aria-hidden="true">📈</span>
            <span className="font-medium">Current APR</span>
          </div>
          <div className="text-2xl font-bold">
            {protocol ? formatPercentage(protocol.currentRewardRate) : '0%'}
          </div>
        </div>

        {/* Total Users */}
        <div className="bg-gradient-to-r from-orange-400 to-red-500 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl" aria-hidden="true">👥</span>
            <span className="font-medium">Total Users</span>
          </div>
          <div className="text-2xl font-bold">
            {protocol ? parseInt(protocol.totalUsers).toLocaleString() : '0'}
          </div>
        </div>

        {/* Rewards Paid */}
        <div className="bg-gradient-to-r from-teal-400 to-blue-500 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl" aria-hidden="true">🎁</span>
            <span className="font-medium">Total Rewards</span>
          </div>
          <div className="text-2xl font-bold">
            {protocol ? formatTokenAmount(protocol.totalRewardsPaid) : '0'} STK
          </div>
        </div>
      </div>

      {/* Period Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 border border-blue-200 p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl" aria-hidden="true">📊</span>
            <span className="font-medium text-blue-700">Period Volume</span>
          </div>
          <div className="text-xl font-bold text-blue-800">
            {totalVolume.toLocaleString(undefined, { maximumFractionDigits: 0 })} STK
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl" aria-hidden="true">💎</span>
            <span className="font-medium text-purple-700">Period Rewards</span>
          </div>
          <div className="text-xl font-bold text-purple-800">
            {totalRewardsPaid.toLocaleString(undefined, { maximumFractionDigits: 0 })} STK
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl" aria-hidden="true">📈</span>
            <span className="font-medium text-green-700">Avg APR</span>
          </div>
          <div className="text-xl font-bold text-green-800">
            {averageAPR.toFixed(2)}%
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl" aria-hidden="true">⭐</span>
            <span className="font-medium text-orange-700">Peak Users</span>
          </div>
          <div className="text-xl font-bold text-orange-800">
            {peakUsers.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Recent APR Changes */}
      {rateHistory.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span aria-hidden="true">📉</span>
            Recent APR Changes
          </h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {rateHistory.slice(0, 10).map((rate) => (
              <div key={rate.id} className="flex items-center justify-between py-2 border-b border-gray-200 last:border-b-0">
                <div className="flex items-center gap-3">
                  <span className={`text-sm ${
                    parseFloat(rate.newRate) > parseFloat(rate.oldRate) 
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`}>
                    {parseFloat(rate.newRate) > parseFloat(rate.oldRate) ? '↗️' : '↘️'}
                  </span>
                  <div>
                    <div className="text-sm font-medium">
                      {formatPercentage(rate.oldRate)} → {formatPercentage(rate.newRate)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatTimestamp(rate.timestamp)}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">
                    TVL: {formatTokenAmount(rate.totalStaked)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 text-center">
        <div className="text-sm text-gray-500">
          Data powered by The Graph • Updates every 30 seconds
        </div>
      </div>
    </section>
  );
}