import 'server-only'
import { prisma } from '@/lib/prisma'
import { buildInvoiceLines, formatInvoiceNumber, type BillableTask } from '@/lib/domain/invoice'

export interface GenerateInvoiceOptions {
  issueDate?: Date
  dueDate?: Date | null
  notes?: string | null
}

export class NoBillableWorkError extends Error {
  constructor(clientId: number) {
    super(`No unbilled work to invoice for client ${clientId}`)
    this.name = 'NoBillableWorkError'
  }
}

/**
 * Create a DRAFT invoice for a client from all unbilled work logs whose endAt is
 * on or before the issue date. Runs in a transaction so the per-year number is
 * unique and the billed work logs are stamped atomically (no double-billing).
 */
export async function generateInvoiceForClient(
  clientId: number,
  options: GenerateInvoiceOptions = {},
) {
  const issueDate = options.issueDate ?? new Date()
  const year = issueDate.getFullYear()

  return prisma.$transaction(async (tx) => {
    // Pull this client's tasks with their not-yet-billed, in-window work logs.
    const tasks = await tx.task.findMany({
      where: { clientId },
      select: {
        id: true,
        name: true,
        rate: true,
        workLogs: {
          where: { invoiceLineId: null, endAt: { lte: issueDate } },
          select: { id: true, hours: true },
        },
      },
    })

    const billable: BillableTask[] = tasks.map((t) => ({
      id: t.id,
      name: t.name,
      rate: t.rate ? Number(t.rate) : null,
      workLogs: t.workLogs.map((w) => ({ id: w.id, hours: Number(w.hours) })),
    }))

    const { lines, subtotal } = buildInvoiceLines(billable)
    if (lines.length === 0) throw new NoBillableWorkError(clientId)

    // Next per-year sequence. Counting inside the transaction keeps it gap-free
    // enough for a single-tenant app; a unique constraint on `number` is the
    // backstop against races.
    const usedThisYear = await tx.invoice.count({
      where: { number: { startsWith: `INV-${year}-` } },
    })
    const number = formatInvoiceNumber(year, usedThisYear + 1)

    const invoice = await tx.invoice.create({
      data: {
        number,
        clientId,
        issueDate,
        dueDate: options.dueDate ?? null,
        notes: options.notes ?? null,
        subtotal,
        total: subtotal, // no tax/discount yet — wire in here when needed
      },
    })

    // Create each line, then stamp its work logs as billed.
    for (const line of lines) {
      const created = await tx.invoiceLine.create({
        data: {
          invoiceId: invoice.id,
          description: line.description,
          quantity: line.quantity,
          unitRate: line.unitRate,
          amount: line.amount,
        },
      })
      await tx.workLog.updateMany({
        where: { id: { in: line.workLogIds } },
        data: { invoiceLineId: created.id },
      })
    }

    return tx.invoice.findUniqueOrThrow({
      where: { id: invoice.id },
      include: { lines: true, client: true },
    })
  })
}
