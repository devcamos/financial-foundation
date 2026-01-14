import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 12

/**
 * Hash a password before storing in database
 * @param password - Plain text password (NEVER store this!)
 * @returns Hashed password with salt included
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS)
}

/**
 * Verify a password against a stored hash
 * @param password - Plain text password from user input
 * @param hash - Stored hash from database
 * @returns true if password matches, false otherwise
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/**
 * Validate password strength
 * Client-side validation is for UX, but ALWAYS validate server-side too!
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters')
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter')
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter')
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number')
  }
  if (!/[@$!%*#?&]/.test(password)) {
    errors.push('Password must contain at least one special character (@$!%*#?&)')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}
