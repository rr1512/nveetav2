// Centralized validation rules for forms and API endpoints

export type ValidationRule = (value: string, options?: unknown) => string | null

// Basic validation rules - all return ValidationRule functions
export const validationRules = {
  required: (fieldName = 'This field'): ValidationRule => (value: string): string | null => {
    if (!value.trim()) {
      return `${fieldName} is required`
    }
    return null
  },

  email: (): ValidationRule => (value: string): string | null => {
    if (!value.trim()) return null // Let required rule handle empty values

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(value)) {
      return 'Please enter a valid email address'
    }
    return null
  },

  minLength: (minLength: number): ValidationRule => (value: string): string | null => {
    if (!value.trim()) return null // Let required rule handle empty values

    if (value.length < minLength) {
      return `Must be at least ${minLength} characters long`
    }
    return null
  },

  maxLength: (maxLength: number): ValidationRule => (value: string): string | null => {
    if (value.length > maxLength) {
      return `Must be no more than ${maxLength} characters long`
    }
    return null
  },

  passwordStrength: (): ValidationRule => (value: string): string | null => {
    if (!value.trim()) return null // Let required rule handle empty values

    if (value.length < 6) {
      return 'Password must be at least 6 characters long'
    }

    // Check for at least one uppercase, one lowercase, one number
    const hasUpperCase = /[A-Z]/.test(value)
    const hasLowerCase = /[a-z]/.test(value)
    const hasNumbers = /\d/.test(value)

    if (!hasUpperCase || !hasLowerCase || !hasNumbers) {
      return 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    }

    return null
  },

  passwordsMatch: (confirmPassword: string): ValidationRule => (value: string): string | null => {
    if (!value.trim()) return null // Let required rule handle empty values

    if (value !== confirmPassword) {
      return 'Passwords do not match'
    }
    return null
  },

  name: (): ValidationRule => (value: string): string | null => {
    if (!value.trim()) return null // Let required rule handle empty values

    if (value.length < 2) {
      return 'Name must be at least 2 characters long'
    }

    if (value.length > 50) {
      return 'Name must be no more than 50 characters long'
    }

    // Allow letters, spaces, hyphens, and apostrophes
    const nameRegex = /^[a-zA-Z\s\-']+$/
    if (!nameRegex.test(value)) {
      return 'Name can only contain letters, spaces, hyphens, and apostrophes'
    }

    return null
  },
}

// Validation schemas for different forms
export const formValidationSchemas: Record<string, Record<string, ValidationRule[]>> = {
  login: {
    email: [validationRules.required('Email'), validationRules.email()],
    password: [validationRules.required('Password')],
  },

  register: {
    name: [validationRules.required('Full name'), validationRules.name()],
    email: [validationRules.required('Email'), validationRules.email()],
    password: [validationRules.required('Password'), validationRules.minLength(6)],
    confirmPassword: [
      validationRules.required('Password confirmation'),
      validationRules.passwordsMatch(''), // Will be updated dynamically
    ],
  },

  changePassword: {
    currentPassword: [validationRules.required('Current password')],
    newPassword: [validationRules.required('New password'), validationRules.minLength(6)],
    confirmPassword: [
      validationRules.required('Password confirmation'),
      validationRules.passwordsMatch(''), // Will be updated dynamically
    ],
  },

  updateProfile: {
    name: [validationRules.required('Full name'), validationRules.name()],
    email: [validationRules.required('Email'), validationRules.email()],
  },
}

// Utility function to validate a single field
export function validateField(
  fieldName: string,
  value: string,
  rules: ValidationRule[]
): string | null {
  for (const rule of rules) {
    const error = rule(value)
    if (error) {
      return error
    }
  }
  return null
}

// Utility function to validate entire form
export function validateForm(
  formData: Record<string, string>,
  schema: Record<string, ValidationRule[]>
): Record<string, string> {
  const errors: Record<string, string> = {}

  // Handle dynamic password matching for register and changePassword forms
  if (schema.confirmPassword && formData.newPassword) {
    const confirmPasswordRules = schema.confirmPassword.map(rule =>
      rule.name === 'passwordsMatch' ? validationRules.passwordsMatch(formData.newPassword) : rule
    )
    schema = { ...schema, confirmPassword: confirmPasswordRules }
  }

  Object.entries(schema).forEach(([fieldName, rules]) => {
    const value = formData[fieldName] || ''
    const error = validateField(fieldName, value, rules)
    if (error) {
      errors[fieldName] = error
    }
  })

  return errors
}

// Server-side validation utilities (for API routes)
export const serverValidation = {
  validateLogin: (data: { email?: string; password?: string }) => {
    const errors: string[] = []

    if (!data.email?.trim()) {
      errors.push('Email is required')
    } else if (validationRules.email()(data.email)) {
      errors.push('Invalid email format')
    }

    if (!data.password?.trim()) {
      errors.push('Password is required')
    }

    return errors
  },

  validateRegister: (data: { name?: string; email?: string; password?: string }) => {
    const errors: string[] = []

    if (!data.name?.trim()) {
      errors.push('Name is required')
    } else if (validationRules.name()(data.name)) {
      errors.push('Invalid name format')
    }

    if (!data.email?.trim()) {
      errors.push('Email is required')
    } else if (validationRules.email()(data.email)) {
      errors.push('Invalid email format')
    }

    if (!data.password?.trim()) {
      errors.push('Password is required')
    } else if (data.password.length < 6) {
      errors.push('Password must be at least 6 characters long')
    }

    return errors
  },

  validateChangePassword: (data: { currentPassword?: string; newPassword?: string }) => {
    const errors: string[] = []

    if (!data.currentPassword?.trim()) {
      errors.push('Current password is required')
    }

    if (!data.newPassword?.trim()) {
      errors.push('New password is required')
    } else if (data.newPassword.length < 6) {
      errors.push('New password must be at least 6 characters long')
    }

    return errors
  },
}