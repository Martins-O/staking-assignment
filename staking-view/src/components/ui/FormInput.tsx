'use client'

import React, { forwardRef, InputHTMLAttributes, useState, useEffect } from 'react'
import { validateTokenAmount, ValidationResult, statusIndicators } from '@/lib/uiUtils'

interface FormInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string
  helpText?: string
  error?: string
  warning?: string
  validation?: 'token' | 'address' | 'percentage' | 'custom'
  validationParams?: {
    balance?: string
    min?: string
    max?: string
    customValidator?: (value: string) => ValidationResult
  }
  onValueChange?: (value: string, validation: ValidationResult) => void
  showValidation?: boolean
  suffix?: string
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({
    label,
    helpText,
    error,
    warning,
    validation,
    validationParams = {},
    onValueChange,
    showValidation = true,
    suffix,
    className = '',
    id,
    required,
    ...props
  }, ref) => {
    const [value, setValue] = useState(props.value?.toString() || '')
    const [validationResult, setValidationResult] = useState<ValidationResult>({ isValid: true })
    const [touched, setTouched] = useState(false)
    
    const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, '-')}`
    const errorId = `${inputId}-error`
    const helpId = `${inputId}-help`
    
    // Determine validation state
    const currentError = error || (touched && showValidation && validationResult.error)
    const currentWarning = warning || (touched && showValidation && validationResult.warning)
    const isValid = !currentError
    
    // Input styling based on state
    const baseInputClasses = 'w-full px-4 py-3 border rounded-lg transition-all duration-200 focus:ring-4 focus:outline-none'
    const stateClasses = currentError
      ? 'border-red-500 focus:border-red-600 focus:ring-red-200 bg-red-50'
      : currentWarning
      ? 'border-yellow-500 focus:border-yellow-600 focus:ring-yellow-200 bg-yellow-50'
      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-200 bg-white'
    
    const inputClasses = `${baseInputClasses} ${stateClasses} ${className}`.trim()

    // Handle validation
    useEffect(() => {
      if (!validation || !value) {
        setValidationResult({ isValid: true })
        return
      }

      let result: ValidationResult
      
      switch (validation) {
        case 'token':
          result = validateTokenAmount(
            value,
            validationParams.balance,
            validationParams.min,
            validationParams.max
          )
          break
        case 'custom':
          result = validationParams.customValidator?.(value) || { isValid: true }
          break
        default:
          result = { isValid: true }
      }
      
      setValidationResult(result)
      onValueChange?.(value, result)
    }, [value, validation, validationParams, onValueChange])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value
      setValue(newValue)
    }

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setTouched(true)
      props.onBlur?.(e)
    }

    return (
      <div className="space-y-2">
        {/* Label */}
        <label 
          htmlFor={inputId}
          className="block text-sm font-semibold text-gray-700"
        >
          {label}
          {required && (
            <span className="text-red-500 ml-1" aria-label="required">*</span>
          )}
        </label>
        
        {/* Input Container */}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClasses}
            aria-invalid={!isValid}
            aria-describedby={`${currentError ? errorId : ''} ${helpText ? helpId : ''}`.trim() || undefined}
            {...props}
          />
          
          {/* Suffix */}
          {suffix && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium pointer-events-none">
              {suffix}
            </div>
          )}
          
          {/* Validation Icon */}
          {touched && showValidation && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
              {currentError && (
                <span 
                  className="text-red-500 text-lg"
                  aria-label={statusIndicators.error.text}
                >
                  {statusIndicators.error.emoji}
                </span>
              )}
              {!currentError && currentWarning && (
                <span 
                  className="text-yellow-500 text-lg"
                  aria-label={statusIndicators.warning.text}
                >
                  {statusIndicators.warning.emoji}
                </span>
              )}
              {!currentError && !currentWarning && validationResult.isValid && value && (
                <span 
                  className="text-green-500 text-lg"
                  aria-label={statusIndicators.success.text}
                >
                  {statusIndicators.success.emoji}
                </span>
              )}
            </div>
          )}
        </div>
        
        {/* Help Text */}
        {helpText && (
          <p id={helpId} className="text-sm text-gray-600">
            {helpText}
          </p>
        )}
        
        {/* Error Message */}
        {currentError && (
          <div 
            id={errorId}
            role="alert"
            className="flex items-center gap-2 text-sm text-red-600"
          >
            <span aria-hidden="true">{statusIndicators.error.emoji}</span>
            <span>{currentError}</span>
          </div>
        )}
        
        {/* Warning Message */}
        {!currentError && currentWarning && (
          <div className="flex items-center gap-2 text-sm text-yellow-600">
            <span aria-hidden="true">{statusIndicators.warning.emoji}</span>
            <span>{currentWarning}</span>
          </div>
        )}
      </div>
    )
  }
)

FormInput.displayName = 'FormInput'