'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { parseContractError, getErrorIcon, getErrorColor, getErrorBgColor, ErrorInfo } from '@/lib/errorHandling'

interface ErrorNotificationProps {
  error: unknown | null
  onClose: () => void
  autoClose?: boolean
  autoCloseDelay?: number
}

export default function ErrorNotification({ 
  error, 
  onClose, 
  autoClose = true, 
  autoCloseDelay = 8000 
}: ErrorNotificationProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [errorInfo, setErrorInfo] = useState<ErrorInfo | null>(null)

  const handleClose = useCallback(() => {
    setIsVisible(false)
    setTimeout(() => {
      onClose()
    }, 300) // Wait for animation to complete
  }, [onClose])

  useEffect(() => {
    if (error) {
      const parsedError = parseContractError(error)
      setErrorInfo(parsedError)
      setIsVisible(true)

      if (autoClose && parsedError.severity !== 'error') {
        const timer = setTimeout(() => {
          handleClose()
        }, autoCloseDelay)

        return () => clearTimeout(timer)
      }
    } else {
      setIsVisible(false)
      setErrorInfo(null)
    }
  }, [error, autoClose, autoCloseDelay, handleClose])

  if (!errorInfo || !isVisible) return null

  return (
    <div className="fixed top-4 right-4 z-50 max-w-md">
      <div className={`
        transform transition-all duration-300 ease-in-out
        ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
        ${getErrorBgColor(errorInfo.severity)}
        border rounded-lg shadow-lg p-4 backdrop-blur-sm
      `}>
        <div className="flex items-start space-x-3">
          {/* Icon */}
          <div className="flex-shrink-0 text-2xl">
            {getErrorIcon(errorInfo.severity)}
          </div>
          
          {/* Content */}
          <div className="flex-1 min-w-0">
            <h4 className={`font-semibold ${getErrorColor(errorInfo.severity)} text-sm`}>
              {errorInfo.title}
            </h4>
            <p className="text-sm text-gray-700 mt-1">
              {errorInfo.message}
            </p>
            {errorInfo.suggestion && (
              <p className="text-xs text-gray-600 mt-2 italic">
                💡 {errorInfo.suggestion}
              </p>
            )}
          </div>
          
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
        
        {/* Progress bar for auto-close */}
        {autoClose && errorInfo.severity !== 'error' && (
          <div className="mt-3">
            <div className="w-full bg-gray-200 rounded-full h-1">
              <div 
                className={`h-1 rounded-full transition-all ease-linear ${
                  errorInfo.severity === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                }`}
                style={{
                  animation: `shrink ${autoCloseDelay}ms linear`,
                  width: '100%'
                }}
              ></div>
            </div>
          </div>
        )}
      </div>
      
      <style jsx>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  )
}