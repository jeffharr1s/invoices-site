import { describe, it, expect } from 'vitest'
import { calculatePriority, dueDatePoints } from './priority'

const NOW = new Date(2026, 0, 1) // 2026-01-01

describe('dueDatePoints', () => {
  it('is 0 with no due date', () => {
    expect(dueDatePoints(null, NOW)).toBe(0)
  })

  it('is 50 when overdue', () => {
    expect(dueDatePoints(new Date(2025, 11, 31), NOW)).toBe(50)
  })

  it('is 25 within a week (inclusive of today and +7)', () => {
    expect(dueDatePoints(new Date(2026, 0, 1), NOW)).toBe(25)
    expect(dueDatePoints(new Date(2026, 0, 8), NOW)).toBe(25)
  })

  it('slides down across the longer horizons', () => {
    expect(dueDatePoints(new Date(2026, 0, 9), NOW)).toBe(12) // ~3 weeks
    expect(dueDatePoints(new Date(2026, 2, 1), NOW)).toBe(9) // 2 months
    expect(dueDatePoints(new Date(2026, 5, 1), NOW)).toBe(6) // 5 months
    expect(dueDatePoints(new Date(2027, 0, 1), NOW)).toBe(1) // 1 year
  })

  it('is 0 more than a year out', () => {
    expect(dueDatePoints(new Date(2027, 1, 1), NOW)).toBe(0)
  })
})

describe('calculatePriority', () => {
  it('is always 0 for finished tasks', () => {
    expect(
      calculatePriority(
        { status: 'FINISHED', complexity: 'HARD', dueDate: new Date(2025, 0, 1) },
        NOW,
      ),
    ).toBe(0)
  })

  it('sums complexity + status + due-date points', () => {
    // HARD(5) + NOT_STARTED(5) + overdue(50)
    expect(
      calculatePriority(
        { status: 'NOT_STARTED', complexity: 'HARD', dueDate: new Date(2025, 0, 1) },
        NOW,
      ),
    ).toBe(60)
    // EASY(1) + IN_PROGRESS(3) + no due date(0)
    expect(
      calculatePriority({ status: 'IN_PROGRESS', complexity: 'EASY', dueDate: null }, NOW),
    ).toBe(4)
  })
})
