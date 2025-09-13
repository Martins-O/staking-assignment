// Transaction history utilities

export interface Transaction {
  hash: string;
  type: 'stake' | 'withdraw' | 'claim' | 'emergency' | 'approve';
  amount?: string;
  timestamp: number;
  status: 'pending' | 'completed' | 'failed';
  network?: string;
}

const STORAGE_KEY = 'stakevault_transactions';

export function saveTransaction(transaction: Transaction): void {
  if (typeof window === 'undefined') return;
  
  try {
    const existing = getTransactionHistory();
    const updated = [transaction, ...existing].slice(0, 50); // Keep last 50 transactions
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Failed to save transaction:', error);
  }
}

export function getTransactionHistory(): Transaction[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load transaction history:', error);
    return [];
  }
}

export function clearTransactionHistory(): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear transaction history:', error);
  }
}

export function formatTransactionType(type: Transaction['type']): string {
  const types = {
    stake: '🏦 Deposited',
    withdraw: '💸 Withdrew', 
    claim: '🎁 Claimed Rewards',
    emergency: '🚨 Emergency Exit',
    approve: '✋ Approved Tokens'
  };
  return types[type] || type;
}

export function formatTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
}