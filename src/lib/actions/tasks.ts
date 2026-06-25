'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'
import { calculatePriority } from '@/lib/domain/priority'

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  description: z.string().trim().nullable(),
  notes: z.string().trim().nullable(),
  status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'FINISHED']),
  complexity: z.enum(['NOT_ESTIMATED', 'EASY', 'MEDIUM', 'HARD']),
  clientId: z.number().int().nullable(),
  dueDate: z.date().nullable(),
  rate: z.number().nonnegative().nullable(),
})

function str(v: FormDataEntryValue | null): string | null {
  const s = (v ?? '').toString().trim()
  return s ? s : null
}

function parse(formData: FormData) {
  const data = schema.parse({
    name: formData.get('name'),
    description: str(formData.get('description')),
    notes: str(formData.get('notes')),
    status: formData.get('status'),
    complexity: formData.get('complexity'),
    clientId: str(formData.get('clientId')) ? Number(formData.get('clientId')) : null,
    dueDate: str(formData.get('dueDate')) ? new Date(formData.get('dueDate') as string) : null,
    rate: str(formData.get('rate')) ? Number(formData.get('rate')) : null,
  })
  // Cache the priority score so lists can sort cheaply (recomputed on save).
  const priority = calculatePriority(data, new Date())
  return { ...data, priority }
}

export async function createTask(formData: FormData) {
  const session = await auth()
  const data = parse(formData)
  await prisma.task.create({ data: { ...data, userId: session?.user?.id ?? null } })
  revalidatePath('/tasks')
  redirect('/tasks')
}

export async function updateTask(id: number, formData: FormData) {
  await prisma.task.update({ where: { id }, data: parse(formData) })
  revalidatePath('/tasks')
  revalidatePath(`/tasks/${id}`)
  redirect(`/tasks/${id}`)
}

export async function deleteTask(id: number) {
  await prisma.task.delete({ where: { id } })
  revalidatePath('/tasks')
  redirect('/tasks')
}
