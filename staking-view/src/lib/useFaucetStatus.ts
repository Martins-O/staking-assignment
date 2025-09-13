import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';

interface FaucetUsage {
  lastUsed: number;
  timesUsed: number;
}

const FAUCET_STORAGE_KEY = 'staking-faucet-usage';
const COOLDOWN_PERIOD = 5 * 60 * 1000; // 5 minutes in milliseconds

export function useFaucetStatus() {
  const { address } = useAccount();
  const [canUseFaucet, setCanUseFaucet] = useState(true);
  const [timeUntilNextClaim, setTimeUntilNextClaim] = useState(0);
  const [timesUsed, setTimesUsed] = useState(0);

  useEffect(() => {
    if (!address) return;

    const checkFaucetStatus = () => {
      try {
        const stored = localStorage.getItem(`${FAUCET_STORAGE_KEY}-${address.toLowerCase()}`);
        if (!stored) {
          setCanUseFaucet(true);
          setTimeUntilNextClaim(0);
          setTimesUsed(0);
          return;
        }

        const usage: FaucetUsage = JSON.parse(stored);
        const now = Date.now();
        const timeSinceLastUse = now - usage.lastUsed;
        
        if (timeSinceLastUse < COOLDOWN_PERIOD) {
          setCanUseFaucet(false);
          setTimeUntilNextClaim(COOLDOWN_PERIOD - timeSinceLastUse);
        } else {
          setCanUseFaucet(true);
          setTimeUntilNextClaim(0);
        }
        
        setTimesUsed(usage.timesUsed);
      } catch (error) {
        console.error('Error checking faucet status:', error);
        setCanUseFaucet(true);
        setTimeUntilNextClaim(0);
        setTimesUsed(0);
      }
    };

    checkFaucetStatus();
    
    // Update countdown every second
    const interval = setInterval(() => {
      setTimeUntilNextClaim(prev => {
        if (prev <= 1000) {
          setCanUseFaucet(true);
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [address]);

  const recordFaucetUsage = () => {
    if (!address) return;

    try {
      const usage: FaucetUsage = {
        lastUsed: Date.now(),
        timesUsed: timesUsed + 1,
      };

      localStorage.setItem(
        `${FAUCET_STORAGE_KEY}-${address.toLowerCase()}`, 
        JSON.stringify(usage)
      );

      setCanUseFaucet(false);
      setTimeUntilNextClaim(COOLDOWN_PERIOD);
      setTimesUsed(usage.timesUsed);
    } catch (error) {
      console.error('Error recording faucet usage:', error);
    }
  };

  const formatTimeRemaining = (milliseconds: number): string => {
    if (milliseconds <= 0) return '';
    
    const minutes = Math.floor(milliseconds / (1000 * 60));
    const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);
    
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  return {
    canUseFaucet: canUseFaucet && timeUntilNextClaim === 0,
    timeUntilNextClaim,
    timesUsed,
    recordFaucetUsage,
    formatTimeRemaining: () => formatTimeRemaining(timeUntilNextClaim),
  };
}