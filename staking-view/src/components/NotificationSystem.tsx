'use client';

import { useState, useEffect, useCallback } from 'react';
import { useReadContract, useAccount } from 'wagmi';
import { CONTRACT_ADDRESS, STAKING_CONTRACT_ABI } from '../lib/web3';
import { formatEther } from 'viem';

interface Notification {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  message: string;
  icon: string;
  timestamp: number;
  autoClose: boolean;
}

export function NotificationSystem() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { address } = useAccount();

  // Get user details
  const { data: userDetails } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: STAKING_CONTRACT_ABI,
    functionName: 'getUserDetails',
    args: address ? [address] : undefined,
    query: { 
      enabled: !!address && CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000',
      refetchInterval: 30000 // Check every 30 seconds
    }
  });

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };

    setNotifications(prev => [newNotification, ...prev].slice(0, 5)); // Keep max 5 notifications

    if (notification.autoClose) {
      setTimeout(() => {
        removeNotification(newNotification.id);
      }, 5000);
    }
  }, [removeNotification]);

  useEffect(() => {
    if (!userDetails || !address) return;

    const { stakedAmount, canWithdraw } = userDetails;
    const stakedAmountNum = Number(formatEther(stakedAmount));

    // Check if tokens just became ready for withdrawal
    if (stakedAmountNum > 0 && canWithdraw) {
      const lastNotification = localStorage.getItem(`withdrawal_ready_${address}`);
      const now = Date.now();
      
      // Only show notification once per day to avoid spam
      if (!lastNotification || now - parseInt(lastNotification) > 24 * 60 * 60 * 1000) {
        addNotification({
          type: 'success',
          title: 'Tokens Ready! 🎉',
          message: `Your ${stakedAmountNum.toFixed(4)} tokens are ready to withdraw!`,
          icon: '💸',
          autoClose: false
        });
        
        localStorage.setItem(`withdrawal_ready_${address}`, now.toString());
      }
    }
  }, [userDetails, address, addNotification]);


  const clearAll = () => {
    setNotifications([]);
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm">
      {/* Clear All Button */}
      {notifications.length > 1 && (
        <button
          onClick={clearAll}
          className="w-full text-center text-xs text-gray-500 hover:text-gray-700 transition-colors"
        >
          Clear All
        </button>
      )}

      {/* Notifications */}
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`relative bg-white/95 backdrop-blur-sm border-l-4 rounded-2xl shadow-lg p-4 transform transition-all duration-300 hover:scale-105 ${
            notification.type === 'success'
              ? 'border-green-500'
              : notification.type === 'warning'
              ? 'border-yellow-500'
              : 'border-blue-500'
          }`}
        >
          <button
            onClick={() => removeNotification(notification.id)}
            className="absolute top-2 right-2 w-6 h-6 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center text-xs transition-colors"
          >
            ✕
          </button>

          <div className="flex items-start gap-3 pr-6">
            <div className="text-2xl">{notification.icon}</div>
            <div className="flex-1">
              <div className="font-bold text-gray-800 text-sm mb-1">
                {notification.title}
              </div>
              <div className="text-gray-600 text-xs leading-relaxed">
                {notification.message}
              </div>
              <div className="text-gray-400 text-xs mt-2">
                {new Date(notification.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}