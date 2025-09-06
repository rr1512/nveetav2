import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { ValidationRule } from '@/lib/validation'

interface FormField {
  value: string
  error?: string
}

interface FormState {
  [key: string]: FormField
}

type ValidationRules = Record<string, ValidationRule | ValidationRule[]>

interface UseFormOptions {
  initialValues?: Record<string, string>
  validationRules?: ValidationRules
  onSuccess?: (data: unknown) => void
  onError?: (error: string) => void
}

export function useForm(options: UseFormOptions = {}) {
  const { initialValues = {}, validationRules = {}, onSuccess, onError } = options
  const router = useRouter()

  // Initialize form state
  const [formData, setFormData] = useState<FormState>(() => {
    const initial: FormState = {}
    Object.entries(initialValues).forEach(([key, value]) => {
      initial[key] = { value }
    })
    return initial
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // Update field value
  const setFieldValue = useCallback((field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        value,
        error: undefined // Clear error when user types
      }
    }))
    // Clear submit error when user starts typing
    if (submitError) setSubmitError('')
  }, [submitError])

  // Validate single field
  const validateField = useCallback((field: string, value: string) => {
    const rule = validationRules[field]
    if (!rule) return null

    // Handle both single rule and array of rules
    if (Array.isArray(rule)) {
      for (const validationFn of rule) {
        const error = validationFn(value)
        if (error) return error
      }
      return null
    } else {
      return rule(value)
    }
  }, [validationRules])

  // Validate all fields
  const validateForm = useCallback(() => {
    let isValid = true
    const newFormData = { ...formData }

    Object.entries(formData).forEach(([field, fieldData]) => {
      const error = validateField(field, fieldData.value)
      if (error) {
        newFormData[field] = { ...fieldData, error }
        isValid = false
      }
    })

    setFormData(newFormData)
    return isValid
  }, [formData, validateField])

  // Get form values as plain object
  const getFormValues = useCallback(() => {
    const values: Record<string, string> = {}
    Object.entries(formData).forEach(([key, field]) => {
      values[key] = field.value
    })
    return values
  }, [formData])

  // Check if form has changes
  const hasChanges = useCallback(() => {
    return Object.entries(formData).some(([key, field]) => {
      return field.value !== (initialValues[key] || '')
    })
  }, [formData, initialValues])

  // Reset form to initial values
  const resetForm = useCallback(() => {
    const reset: FormState = {}
    Object.entries(initialValues).forEach(([key, value]) => {
      reset[key] = { value }
    })
    setFormData(reset)
    setSubmitError('')
  }, [initialValues])

  // Handle form submission
  const handleSubmit = useCallback(async (
    submitFn: (values: Record<string, string>) => Promise<unknown>,
    options: {
      redirectTo?: string
      refresh?: boolean
    } = {}
  ) => {
    if (!validateForm()) return

    setIsSubmitting(true)
    setSubmitError('')

    try {
      const values = getFormValues()
      const result = await submitFn(values)

      if (options.redirectTo) {
        router.push(options.redirectTo)
        if (options.refresh) {
          router.refresh()
        }
      }

      onSuccess?.(result)
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred'
      setSubmitError(errorMessage)
      onError?.(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }, [validateForm, getFormValues, router, onSuccess, onError])

  return {
    // State
    formData,
    isSubmitting,
    submitError,

    // Actions
    setFieldValue,
    validateField,
    validateForm,
    getFormValues,
    hasChanges,
    resetForm,
    handleSubmit,

    // Helpers
    getFieldValue: (field: string) => formData[field]?.value || '',
    getFieldError: (field: string) => formData[field]?.error,
    hasFieldError: (field: string) => Boolean(formData[field]?.error),
    isFieldValid: (field: string) => !formData[field]?.error,
  }
}