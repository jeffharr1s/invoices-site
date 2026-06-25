import { describe, it, expect } from 'vitest'
import { formatPhone } from './phone'

describe('formatPhone', () => {
  it('formats 10-digit US numbers', () => {
    expect(formatPhone('5551234567')).toBe('(555) 123-4567')
  })

  it('formats 7-digit numbers', () => {
    expect(formatPhone('1234567')).toBe('123-4567')
  })

  it('strips existing punctuation before formatting', () => {
    expect(formatPhone('(555) 123-4567')).toBe('(555) 123-4567')
  })

  it('returns "None" for empty/null', () => {
    expect(formatPhone(null)).toBe('None')
    expect(formatPhone('')).toBe('None')
  })

  it('falls back to the raw string for non-US formats', () => {
    expect(formatPhone('+44 20 7946 0958')).toBe('+44 20 7946 0958')
  })
})
