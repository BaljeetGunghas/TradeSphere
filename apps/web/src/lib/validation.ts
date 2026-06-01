import { validateEmail, validatePasswordStrength } from './xss';

/**
 * Comprehensive validation utilities for form inputs
 */

export interface ValidationError {
  field: string;
  message: string;
  type: 'required' | 'format' | 'length' | 'strength' | 'match' | 'custom';
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

/**
 * Validate email field
 */
export function validateEmailField(email: string): ValidationError | null {
  if (!email || email.trim().length === 0) {
    return {
      field: 'email',
      message: 'Email is required',
      type: 'required',
    };
  }

  if (!validateEmail(email)) {
    return {
      field: 'email',
      message: 'Please enter a valid email address',
      type: 'format',
    };
  }

  return null;
}

/**
 * Validate password field
 */
export function validatePasswordField(password: string): ValidationError | null {
  if (!password || password.length === 0) {
    return {
      field: 'password',
      message: 'Password is required',
      type: 'required',
    };
  }

  const result = validatePasswordStrength(password);

  if (!result.valid) {
    return {
      field: 'password',
      message: 'Password must be at least 8 characters and contain uppercase, lowercase, and numbers',
      type: 'strength',
    };
  }

  return null;
}

/**
 * Validate confirm password matches
 */
export function validatePasswordMatch(password: string, confirm: string): ValidationError | null {
  if (password !== confirm) {
    return {
      field: 'confirmPassword',
      message: 'Passwords do not match',
      type: 'match',
    };
  }

  return null;
}

/**
 * Validate text input length
 */
export function validateLength(
  value: string,
  min: number,
  max: number,
  fieldName: string
): ValidationError | null {
  if (!value || value.length === 0) {
    return {
      field: fieldName,
      message: `${fieldName} is required`,
      type: 'required',
    };
  }

  if (value.length < min) {
    return {
      field: fieldName,
      message: `${fieldName} must be at least ${min} characters`,
      type: 'length',
    };
  }

  if (value.length > max) {
    return {
      field: fieldName,
      message: `${fieldName} must not exceed ${max} characters`,
      type: 'length',
    };
  }

  return null;
}

/**
 * Validate required field
 */
export function validateRequired(value: unknown, fieldName: string): ValidationError | null {
  if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
    return {
      field: fieldName,
      message: `${fieldName} is required`,
      type: 'required',
    };
  }

  return null;
}

/**
 * Validate number range
 */
export function validateNumberRange(
  value: number,
  min: number,
  max: number,
  fieldName: string
): ValidationError | null {
  if (value < min) {
    return {
      field: fieldName,
      message: `${fieldName} must be at least ${min}`,
      type: 'custom',
    };
  }

  if (value > max) {
    return {
      field: fieldName,
      message: `${fieldName} must not exceed ${max}`,
      type: 'custom',
    };
  }

  return null;
}

/**
 * Validate URL format
 */
export function validateUrl(url: string, fieldName: string = 'URL'): ValidationError | null {
  if (!url || url.length === 0) {
    return {
      field: fieldName,
      message: `${fieldName} is required`,
      type: 'required',
    };
  }

  try {
    new URL(url);
    return null;
  } catch {
    return {
      field: fieldName,
      message: `Please enter a valid ${fieldName}`,
      type: 'format',
    };
  }
}

/**
 * Validate phone number format
 */
export function validatePhoneNumber(phone: string, fieldName: string = 'Phone'): ValidationError | null {
  if (!phone || phone.length === 0) {
    return {
      field: fieldName,
      message: `${fieldName} is required`,
      type: 'required',
    };
  }

  // Basic phone validation - adjust regex based on your requirements
  const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;

  if (!phoneRegex.test(phone)) {
    return {
      field: fieldName,
      message: `Please enter a valid ${fieldName}`,
      type: 'format',
    };
  }

  return null;
}

/**
 * Validate date format
 */
export function validateDateFormat(date: string, fieldName: string = 'Date'): ValidationError | null {
  if (!date || date.length === 0) {
    return {
      field: fieldName,
      message: `${fieldName} is required`,
      type: 'required',
    };
  }

  try {
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      throw new Error('Invalid date');
    }
    return null;
  } catch {
    return {
      field: fieldName,
      message: `Please enter a valid ${fieldName}`,
      type: 'format',
    };
  }
}

/**
 * Validate date is in future
 */
export function validateFutureDate(date: Date, fieldName: string = 'Date'): ValidationError | null {
  if (date <= new Date()) {
    return {
      field: fieldName,
      message: `${fieldName} must be in the future`,
      type: 'custom',
    };
  }

  return null;
}

/**
 * Validate date is in past
 */
export function validatePastDate(date: Date, fieldName: string = 'Date'): ValidationError | null {
  if (date >= new Date()) {
    return {
      field: fieldName,
      message: `${fieldName} must be in the past`,
      type: 'custom',
    };
  }

  return null;
}
