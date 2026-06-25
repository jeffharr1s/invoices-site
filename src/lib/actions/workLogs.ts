'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { calculateHours } from '@/lib/domain/hours'

export async function addWorkLog(taskId: number, formData: FormData) {
  const startAt = new Date(formData.get('startAt') as string)
  const endAt = new Date(formData.get('endAt') as string)

  if (!(endAt > startAt)) {
    redirect(`/tasks/${taskId}?error=bad-range`)
  }

  // Hours are derived, never user-entered — single source of truth is the calculator.
  const hours = calculateHours(startAt, endAt)
  await prisma.workLog.create({ data: { taskId, startAt, endAt, hours } })
  revalidatePath(`/tasks/${taskId}`)
}

export async function deleteWorkLog(id: number, taskId: number) {
  // Only unbilled work logs can be removed; billed ones belong to an invoice.
  await prisma.workLog.deleteMany({ where: { id, invoiceLineId: null } })
  revalidatePath(`/tasks/${taskId}`)
}
