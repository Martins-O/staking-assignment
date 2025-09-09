'use client';

import { useState, useEffect } from 'react';
import { getTransactionHistory, clearTransactionHistory, formatTransactionType, formatTimeAgo, type Transaction } from '../lib/transactionHistory';

export function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const loadTransactions = () => {
      setTransactions(getTransactionHistory());
    };

    loadTransactions();
    
    // Listen for storage changes to update across tabs
    const handleStorageChange = () => loadTransactions();
    window.addEventListener('storage', handleStorageChange);
    
    // Refresh every 30 seconds to update "time ago"
    const interval = setInterval(loadTransactions, 30000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6">
        <button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white p-4 rounded-full shadow-lg transition-all duration-200 transform hover:scale-110"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">📜</span>
            {transactions.length > 0 && (
              <div className="bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
                {transactions.length}
              </div>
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
              <p className="text-gray-600">Your recent blockchain activities</p>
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
          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🏦</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">No Transactions Yet</h3>
              <p className="text-gray-600">
                Your transaction history will appear here after you start staking!
              </p>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {transactions.map((tx, index) => (
                <div
                  key={`${tx.hash}-${index}`}
                  className="bg-gradient-to-r from-gray-50 to-white p-4 rounded-2xl border border-gray-200/50 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold ${
                        tx.status === 'completed' 
                          ? 'bg-green-100 text-green-700' 
                          : tx.status === 'failed' 
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {tx.status === 'completed' ? '✅' : tx.status === 'failed' ? '❌' : '⏳'}
                      </div>
                      <div>
                        <div className="font-bold text-gray-800">
                          {formatTransactionType(tx.type)}
                        </div>
                        {tx.amount && (
                          <div className="text-gray-600">
                            {Number(tx.amount).toFixed(4)} tokens
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-700">
                        {formatTimeAgo(tx.timestamp)}
                      </div>
                      <a
                        href={`https://sepolia.etherscan.io/tx/${tx.hash}`}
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
          {transactions.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200/50">
              <button
                onClick={() => {
                  clearTransactionHistory();
                  setTransactions([]);
                }}
                className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200"
              >
                🗑️ Clear History
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}