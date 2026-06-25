import { describe, it, expect } from 'vitest'
import { buildInvoiceLines, formatInvoiceNumber, type BillableTask } from './invoice'

describe('buildInvoiceLines', () => {
  it('sums unbilled hours into one line per task', () => {
    const tasks: BillableTask[] = [
      {
        id: 1,
        name: 'Logo redesign',
        rate: 80,
        workLogs: [
          { id: 10, hours: 4 },
          { id: 11, hours: 8.5 },
        ],
      },
      { id: 2, name: 'API integration', rate: 80, workLogs: [{ id: 12, hours: 6 }] },
    ]

    const { lines, subtotal } = buildInvoiceLines(tasks)

    expect(lines).toHaveLength(2)
    expect(lines[0]).toMatchObject({
      taskId: 1,
      description: 'Logo redesign',
      quantity: 12.5,
      unitRate: 80,
      amount: 1000,
      workLogIds: [10, 11],
    })
    expect(lines[1].amount).toBe(480)
    expect(subtotal).toBe(1480)
  })

  it('skips tasks with no work logs', () => {
    const { lines, subtotal } = buildInvoiceLines([
      { id: 1, name: 'Empty', rate: 100, workLogs: [] },
    ])
    expect(lines).toHaveLength(0)
    expect(subtotal).toBe(0)
  })

  it('produces a $0 line when rate is missing', () => {
    const { lines } = buildInvoiceLines([
      { id: 1, name: 'No rate', rate: null, workLogs: [{ id: 1, hours: 5 }] },
    ])
    expect(lines[0].unitRate).toBe(0)
    expect(lines[0].amount).toBe(0)
  })
})

describe('formatInvoiceNumber', () => {
  it('zero-pads to four digits per year', () => {
    expect(formatInvoiceNumber(2026, 1)).toBe('INV-2026-0001')
    expect(formatInvoiceNumber(2026, 42)).toBe('INV-2026-0042')
  })
})
