import type { TaskStatus, TaskComplexity, InvoiceStatus } from '@prisma/client'

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

/** Prisma Decimal | number | null -> "$1,480.00". */
export function money(value: { toString(): string } | number | null | undefined): string {
  if (value == null) return currency.format(0)
  return currency.format(Number(value.toString()))
}

export function hours(value: { toString(): string } | number | null | undefined): string {
  if (value == null) return '0h'
  return `${Number(value.toString())}h`
}

export function date(d: Date | string | null | undefined): string {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  NOT_STARTED: 'Not Started',
  IN_PROGRESS: 'In Progress',
  FINISHED: 'Finished',
}

export const COMPLEXITY_LABELS: Record<TaskComplexity, string> = {
  NOT_ESTIMATED: 'Not Estimated',
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
}

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  DRAFT: 'Draft',
  SENT: 'Sent',
  PAID: 'Paid',
  VOID: 'Void',
}
