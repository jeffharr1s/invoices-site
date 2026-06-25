'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const name = z.string().trim().min(1, 'Name is required')

export async function createContactType(formData: FormData) {
  await prisma.contactType.create({ data: { name: name.parse(formData.get('name')) } })
  revalidatePath('/settings')
}

export async function renameContactType(id: number, formData: FormData) {
  await prisma.contactType.update({ where: { id }, data: { name: name.parse(formData.get('name')) } })
  revalidatePath('/settings')
}

export async function deleteContactType(id: number) {
  const inUse = await prisma.contact.count({ where: { contactTypeId: id } })
  if (inUse > 0) redirect('/settings?error=contact-type-in-use')
  await prisma.contactType.delete({ where: { id } })
  revalidatePath('/settings')
}
