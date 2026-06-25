'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const name = z.string().trim().min(1, 'Name is required')

export async function createClientType(formData: FormData) {
  await prisma.clientType.create({ data: { name: name.parse(formData.get('name')) } })
  revalidatePath('/settings')
}

export async function renameClientType(id: number, formData: FormData) {
  await prisma.clientType.update({ where: { id }, data: { name: name.parse(formData.get('name')) } })
  revalidatePath('/settings')
}

export async function deleteClientType(id: number) {
  const inUse = await prisma.client.count({ where: { clientTypeId: id } })
  if (inUse > 0) redirect('/settings?error=client-type-in-use')
  await prisma.clientType.delete({ where: { id } })
  revalidatePath('/settings')
}
