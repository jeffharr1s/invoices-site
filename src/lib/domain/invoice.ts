/**
 * Invoice line-item roll-up (pure, no DB).
 *
 * Policy (chosen for this app):
 *   - One line per task: all unbilled work-log hours for a task collapse into a
 *     single line (description = task name, qty = total hours, rate = task.rate).
 *   - Tasks with no unbilled hours are skipped.
 */

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export interface BillableTask {
  id: number
  name: string
  /** hourly rate; null/0 produces a $0 line so the user notices a missing rate */
  rate: number | null
  workLogs: { id: number; hours: number }[]
}

export interface DraftLine {
  taskId: number
  description: string
  quantity: number
  unitRate: number
  amount: number
  workLogIds: number[]
}

/** Roll a client's billable tasks into invoice lines + subtotal. */
export function buildInvoiceLines(tasks: BillableTask[]): {
  lines: DraftLine[]
  subtotal: number
} {
  const lines: DraftLine[] = []

  for (const task of tasks) {
    if (task.workLogs.length === 0) continue

    const quantity = round2(task.workLogs.reduce((sum, w) => sum + w.hours, 0))
    if (quantity <= 0) continue

    const unitRate = task.rate ?? 0
    lines.push({
      taskId: task.id,
      description: task.name,
      quantity,
      unitRate,
      amount: round2(quantity * unitRate),
      workLogIds: task.workLogs.map((w) => w.id),
    })
  }

  const subtotal = round2(lines.reduce((sum, l) => sum + l.amount, 0))
  return { lines, subtotal }
}

/** INV-2026-0001 — per-year zero-padded sequence. */
export function formatInvoiceNumber(year: number, sequence: number): string {
  return `INV-${year}-${String(sequence).padStart(4, '0')}`
}
