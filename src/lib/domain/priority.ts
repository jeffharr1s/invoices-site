import type { TaskStatus, TaskComplexity } from '@prisma/client'

/**
 * Priority scoring, ported from legacy/lib/priority_calculator.rb.
 *
 * In the Rails app `status` and `complexity` were raw integers that doubled as
 * both label and score. We've split label (enum) from score (these weight maps)
 * so illegal states are unrepresentable while the numbers stay identical.
 */
export const STATUS_POINTS: Record<TaskStatus, number> = {
  NOT_STARTED: 5, // legacy 5
  IN_PROGRESS: 3, // legacy 3
  FINISHED: 0, // legacy 0
}

export const COMPLEXITY_POINTS: Record<TaskComplexity, number> = {
  NOT_ESTIMATED: 0, // legacy 0
  EASY: 1, // legacy 1
  MEDIUM: 3, // legacy 3
  HARD: 5, // legacy 5
}

export interface PriorityInput {
  status: TaskStatus
  complexity: TaskComplexity
  dueDate: Date | null
}

/** Midnight (local) of the given date — mirrors Ruby's date-only comparisons. */
function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function addDays(d: Date, days: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + days)
  return r
}

function addMonths(d: Date, months: number): Date {
  const r = new Date(d)
  r.setMonth(r.getMonth() + months)
  return r
}

/**
 * Points contributed by how soon the task is due. Faithful port of
 * `due_date_to_points`: past = 50, then a sliding scale down to 0 for >1yr out.
 */
export function dueDatePoints(dueDate: Date | null, now: Date = new Date()): number {
  if (dueDate == null) return 0

  const due = startOfDay(dueDate)
  const today = startOfDay(now)

  if (due < today) return 50

  if (due <= addDays(today, 7)) return 25
  if (due <= addMonths(today, 1)) return 12
  if (due <= addMonths(today, 3)) return 9
  if (due <= addMonths(today, 6)) return 6
  if (due <= addMonths(today, 9)) return 3
  if (due <= addMonths(today, 10)) return 2
  if (due <= addMonths(today, 12)) return 1
  return 0 // more than a year out
}

/**
 * Total priority score for a task. Finished tasks are always 0; otherwise
 * complexity + status + due-date proximity, exactly as the Rails app computed.
 */
export function calculatePriority(task: PriorityInput, now: Date = new Date()): number {
  if (task.status === 'FINISHED') return 0
  return (
    COMPLEXITY_POINTS[task.complexity] +
    STATUS_POINTS[task.status] +
    dueDatePoints(task.dueDate, now)
  )
}
