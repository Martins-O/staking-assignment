'use client'

import React, { forwardRef, ButtonHTMLAttributes } from 'react'
import { getButtonClasses, statusIndicators, createLoadingAriaLabel } from '@/lib/uiUtils'

interface AccessibleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  loadingText?: string
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  fullWidth?: boolean
  children: React.ReactNode
}

export const AccessibleButton = forwardRef<HTMLButtonElement, AccessibleButtonProps>(
  ({
    variant = 'primary',
    size = 'md',
    loading = false,
    loadingText,
    icon,
    iconPosition = 'left',
    fullWidth = false,
    disabled,
    className = '',
    children,
    'aria-label': ariaLabel,
    ...props
  }, ref) => {
    const isDisabled = disabled || loading
    const buttonClasses = getButtonClasses(variant, size, isDisabled)
    const widthClass = fullWidth ? 'w-full' : ''
    
    const loadingIcon = (
      <span className="animate-spin inline-block" aria-hidden="true">
        {statusIndicators.loading.emoji}
      </span>
    )
    
    const displayIcon = loading ? loadingIcon : icon
    const displayText = loading && loadingText ? loadingText : children
    
    const finalAriaLabel = loading 
      ? createLoadingAriaLabel(typeof children === 'string' ? children : 'action')
      : ariaLabel

    return (
      <button
        ref={ref}
        className={`${buttonClasses} ${widthClass} ${className}`.trim()}
        disabled={isDisabled}
        aria-label={finalAriaLabel}
        aria-busy={loading}
        {...props}
      >
        <span className="flex items-center justify-center gap-2">
          {displayIcon && iconPosition === 'left' && (
            <span aria-hidden="true">{displayIcon}</span>
          )}
          <span>{displayText}</span>
          {displayIcon && iconPosition === 'right' && (
            <span aria-hidden="true">{displayIcon}</span>
          )}
        </span>
      </button>
    )
  }
)

AccessibleButton.displayName = 'AccessibleButton'