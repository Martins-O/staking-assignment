// Simple notification sounds using Web Audio API

export function playNotificationSound(type: 'success' | 'info' | 'warning' = 'info') {
  if (typeof window === 'undefined') return;

  try {
    // Create audio context
    const audioContext = new (window.AudioContext || (window as typeof window & {webkitAudioContext: typeof AudioContext}).webkitAudioContext)();

    // Different frequencies for different notification types
    const frequencies = {
      success: [523.25, 659.25, 783.99], // C-E-G chord (happy)
      info: [440, 554.37], // A-C# (neutral)  
      warning: [392, 493.88, 392] // G-B-G (attention)
    };

    const freqs = frequencies[type];

    freqs.forEach((freq, index) => {
      setTimeout(() => {
        // Create oscillator
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        // Connect audio nodes
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // Configure sound
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);

        // Configure volume envelope
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

        // Play sound
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
      }, index * 100);
    });
  } catch (error) {
    // Fallback: try using a simple beep
    console.log('Audio notification (sound disabled): ', error);
  }
}

export function requestNotificationPermission() {
  if (typeof window === 'undefined') return;

  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

export function showBrowserNotification(title: string, message: string, icon?: string) {
  if (typeof window === 'undefined') return;

  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      body: message,
      icon: icon || '/favicon.ico',
      badge: '/favicon.ico',
      tag: 'stakevault-notification'
    });
  }
}