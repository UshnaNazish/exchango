export function normalizeSkillName(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
}

export function isStrongPassword(password) {
  return typeof password === 'string' && password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())
}

export function validateNewAccount(values) {
  const errors = {}
  const fullName = String(values.fullName || '').trim()
  const email = String(values.email || '').trim()
  const university = String(values.university || '').trim()
  const department = String(values.department || '').trim()

  if (fullName.length < 2) errors.fullName = 'Enter your full name.'
  else if (fullName.length > 60) errors.fullName = 'Name must be 60 characters or fewer.'

  if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'

  if (!isStrongPassword(values.password)) {
    errors.password = 'Use at least 8 characters with a letter and a number.'
  }

  if (!university) errors.university = 'Enter your university.'
  else if (university.length > 80) errors.university = 'University must be 80 characters or fewer.'

  if (!department) errors.department = 'Enter your department.'
  else if (department.length > 80) errors.department = 'Department must be 80 characters or fewer.'

  return errors
}

export function validateSignup(values) {
  const errors = validateNewAccount(values)
  if (values.password !== values.confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  return errors
}

export function validateProfile(values) {
  const errors = {}
  const fullName = String(values.fullName || '').trim()
  const university = String(values.university || '').trim()
  const department = String(values.department || '').trim()
  const bio = String(values.bio || '')

  if (fullName.length < 2) errors.fullName = 'Enter your full name.'
  else if (fullName.length > 60) errors.fullName = 'Name must be 60 characters or fewer.'
  if (!university) errors.university = 'Enter your university.'
  else if (university.length > 80) errors.university = 'University must be 80 characters or fewer.'
  if (!department) errors.department = 'Enter your department.'
  else if (department.length > 80) errors.department = 'Department must be 80 characters or fewer.'
  if (bio.trim().length > 280) errors.bio = 'Bio must be 280 characters or fewer.'

  return errors
}

export function firstError(errors) {
  return Object.values(errors)[0] || ''
}
