// UI Utilities for accessibility, formatting, and consistency

export interface UIColor {
  bg: string
  text: string
  border: string
  hover: string
  focus: string
}

// WCAG AA compliant color schemes
export const colorSchemes = {
  primary: {
    bg: 'bg-blue-600',
    text: 'text-white',
    border: 'border-blue-600',
    hover: 'hover:bg-blue-700',
    focus: 'focus:ring-4 focus:ring-blue-200 focus:border-blue-700'
  },
  secondary: {
    bg: 'bg-gray-600',
    text: 'text-white',
    border: 'border-gray-600',
    hover: 'hover:bg-gray-700',
    focus: 'focus:ring-4 focus:ring-gray-200 focus:border-gray-700'
  },
  success: {
    bg: 'bg-green-600',
    text: 'text-white',
    border: 'border-green-600',
    hover: 'hover:bg-green-700',
    focus: 'focus:ring-4 focus:ring-green-200 focus:border-green-700'
  },
  warning: {
    bg: 'bg-yellow-600',
    text: 'text-white',
    border: 'border-yellow-600',
    hover: 'hover:bg-yellow-700',
    focus: 'focus:ring-4 focus:ring-yellow-200 focus:border-yellow-700'
  },
  danger: {
    bg: 'bg-red-600',
    text: 'text-white',
    border: 'border-red-600',
    hover: 'hover:bg-red-700',
    focus: 'focus:ring-4 focus:ring-red-200 focus:border-red-700'
  }
} as const

// Status indicators with text alternatives
export const statusIndicators = {
  success: { emoji: '✅', text: 'Success', color: 'text-green-600' },
  error: { emoji: '❌', text: 'Error', color: 'text-red-600' },
  warning: { emoji: '⚠️', text: 'Warning', color: 'text-yellow-600' },
  info: { emoji: 'ℹ️', text: 'Info', color: 'text-blue-600' },
  pending: { emoji: '⏳', text: 'Pending', color: 'text-gray-600' },
  loading: { emoji: '🔄', text: 'Loading', color: 'text-blue-600' }
} as const

// Number formatting utilities
export function formatTokenAmount(
  amount: string | number | bigint,
  options: {
    decimals?: number
    showSymbol?: boolean
    symbol?: string
    compact?: boolean
  } = {}
): string {
  const {
    decimals = 4,
    showSymbol = true,
    symbol = 'tokens',
    compact = false
  } = options

  const num = typeof amount === 'string' ? parseFloat(amount) : Number(amount)
  
  if (isNaN(num)) return '0'
  
  let formatted: string
  
  if (compact && num >= 1000000) {
    formatted = (num / 1000000).toFixed(1) + 'M'
  } else if (compact && num >= 1000) {
    formatted = (num / 1000).toFixed(1) + 'K'
  } else {
    formatted = num.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals
    })
  }
  
  return showSymbol ? `${formatted} ${symbol}` : formatted
}

// Time formatting utilities
export function formatTimeRemaining(seconds: number): string {
  if (seconds <= 0) return 'Available now'
  
  const days = Math.floor(seconds / (24 * 60 * 60))
  const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60))
  const minutes = Math.floor((seconds % (60 * 60)) / 60)
  
  if (days > 0) {
    return `${days}d ${hours}h remaining`
  } else if (hours > 0) {
    return `${hours}h ${minutes}m remaining`
  } else {
    return `${minutes}m remaining`
  }
}

export function formatTimestamp(timestamp: number, options: { relative?: boolean } = {}): string {
  const date = new Date(timestamp)
  
  if (options.relative) {
    const now = Date.now()
    const diffMs = now - timestamp
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
  }
  
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Accessibility helpers
export function getStatusAriaLabel(type: keyof typeof statusIndicators, context?: string): string {
  const indicator = statusIndicators[type]
  return context ? `${indicator.text}: ${context}` : indicator.text
}

export function createLoadingAriaLabel(action: string): string {
  return `${action} in progress, please wait`
}

// Button utilities
export function getButtonClasses(
  variant: keyof typeof colorSchemes,
  size: 'sm' | 'md' | 'lg' = 'md',
  disabled = false
): string {
  const colors = colorSchemes[variant]
  
  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  }
  
  const baseClasses = 'font-semibold rounded-lg transition-all duration-200 border'
  const disabledClasses = disabled 
    ? 'opacity-50 cursor-not-allowed' 
    : `${colors.hover} ${colors.focus} transform hover:scale-105`
  
  return `${baseClasses} ${colors.bg} ${colors.text} ${colors.border} ${sizeClasses[size]} ${disabledClasses}`
}

// Input validation utilities
export interface ValidationResult {
  isValid: boolean
  error?: string
  warning?: string
}

export function validateTokenAmount(
  amount: string,
  balance?: string,
  min?: string,
  max?: string
): ValidationResult {
  if (!amount || amount.trim() === '') {
    return { isValid: false, error: 'Amount is required' }
  }
  
  const num = parseFloat(amount)
  
  if (isNaN(num) || num < 0) {
    return { isValid: false, error: 'Please enter a valid positive number' }
  }
  
  if (num === 0) {
    return { isValid: false, error: 'Amount must be greater than 0' }
  }
  
  if (min && num < parseFloat(min)) {
    return { isValid: false, error: `Minimum amount is ${formatTokenAmount(min)}` }
  }
  
  if (max && num > parseFloat(max)) {
    return { isValid: false, error: `Maximum amount is ${formatTokenAmount(max)}` }
  }
  
  if (balance && num > parseFloat(balance)) {
    return { isValid: false, error: `Insufficient balance. Available: ${formatTokenAmount(balance)}` }
  }
  
  // Warning for very small amounts
  if (num < 0.001) {
    return { 
      isValid: true, 
      warning: 'Very small amounts may result in minimal rewards' 
    }
  }
  
  return { isValid: true }
}

export function validateAddress(address: string): ValidationResult {
  if (!address || address.trim() === '') {
    return { isValid: false, error: 'Address is required' }
  }
  
  if (!address.startsWith('0x')) {
    return { isValid: false, error: 'Address must start with 0x' }
  }
  
  if (address.length !== 42) {
    return { isValid: false, error: 'Address must be 42 characters long' }
  }
  
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return { isValid: false, error: 'Address contains invalid characters' }
  }
  
  return { isValid: true }
}

export function validatePercentage(value: string, min = 0, max = 100): ValidationResult {
  if (!value || value.trim() === '') {
    return { isValid: false, error: 'Percentage is required' }
  }
  
  const num = parseFloat(value)
  
  if (isNaN(num)) {
    return { isValid: false, error: 'Please enter a valid number' }
  }
  
  if (num < min || num > max) {
    return { isValid: false, error: `Percentage must be between ${min}% and ${max}%` }
  }
  
  return { isValid: true }
}

// Screen reader utilities
export function announceToScreenReader(message: string): void {
  const announcement = document.createElement('div')
  announcement.setAttribute('aria-live', 'polite')
  announcement.setAttribute('aria-atomic', 'true')
  announcement.className = 'sr-only'
  announcement.textContent = message
  
  document.body.appendChild(announcement)
  
  setTimeout(() => {
    document.body.removeChild(announcement)
  }, 1000)
}

// Focus management
export function trapFocus(element: HTMLElement): () => void {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  ) as NodeListOf<HTMLElement>
  
  const firstElement = focusableElements[0]
  const lastElement = focusableElements[focusableElements.length - 1]
  
  function handleTabKey(e: KeyboardEvent) {
    if (e.key !== 'Tab') return
    
    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        lastElement.focus()
        e.preventDefault()
      }
    } else {
      if (document.activeElement === lastElement) {
        firstElement.focus()
        e.preventDefault()
      }
    }
  }
  
  element.addEventListener('keydown', handleTabKey)
  firstElement?.focus()
  
  return () => {
    element.removeEventListener('keydown', handleTabKey)
  }
}