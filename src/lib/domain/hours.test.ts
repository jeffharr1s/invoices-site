import { describe, it, expect } from 'vitest'
import { calculateHours } from './hours'

function at(h: number, m: number): Date {
  return new Date(2026, 0, 1, h, m, 0)
}

describe('calculateHours', () => {
  it('returns whole hours with no remainder', () => {
    expect(calculateHours(at(9, 0), at(11, 0))).toBe(2)
  })

  it('rounds 1..29 leftover minutes to 0.25', () => {
    expect(calculateHours(at(9, 0), at(9, 1))).toBe(0.25)
    expect(calculateHours(at(9, 0), at(9, 29))).toBe(0.25)
  })

  it('rounds 30..44 leftover minutes to 0.5', () => {
    expect(calculateHours(at(9, 0), at(9, 30))).toBe(0.5)
    expect(calculateHours(at(9, 0), at(9, 44))).toBe(0.5)
  })

  it('rounds 45..59 leftover minutes to 0.75 (legacy 59-min bug fixed)', () => {
    expect(calculateHours(at(9, 0), at(9, 45))).toBe(0.75)
    expect(calculateHours(at(9, 0), at(9, 59))).toBe(0.75)
  })

  it('combines whole hours and rounded remainder', () => {
    expect(calculateHours(at(9, 0), at(11, 30))).toBe(2.5)
  })

  it('returns 0 for non-positive ranges', () => {
    expect(calculateHours(at(11, 0), at(9, 0))).toBe(0)
    expect(calculateHours(at(9, 0), at(9, 0))).toBe(0)
  })
})
