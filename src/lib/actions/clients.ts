'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  clientTypeId: z
    .preprocess((v) => (v === '' || v == null ? null : Number(v)), z.number().int().nullable()),
})

function parse(formData: FormData) {
  return schema.parse({
    name: formData.get('name'),
    clientTypeId: formData.get('clientTypeId'),
  })
}

export async function createClient(formData: FormData) {
  await prisma.client.create({ data: parse(formData) })
  revalidatePath('/clients')
  redirect('/clients')
}

export async function updateClient(id: number, formData: FormData) {
  await prisma.client.update({ where: { id }, data: parse(formData) })
  revalidatePath('/clients')
  revalidatePath(`/clients/${id}`)
  redirect(`/clients/${id}`)
}

export async function deleteClient(id: number) {
  await prisma.client.delete({ where: { id } })
  revalidatePath('/clients')
  redirect('/clients')
}
