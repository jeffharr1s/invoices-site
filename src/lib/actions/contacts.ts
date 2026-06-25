'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  title: z.string().trim().nullable(),
  email: z.string().trim().nullable(),
  phone: z.string().trim().nullable(),
  skype: z.string().trim().nullable(),
  im: z.string().trim().nullable(),
  clientId: z.number().int(),
  contactTypeId: z.number().int(),
})

function str(v: FormDataEntryValue | null): string | null {
  const s = (v ?? '').toString().trim()
  return s ? s : null
}

function parse(formData: FormData) {
  return schema.parse({
    name: formData.get('name'),
    title: str(formData.get('title')),
    email: str(formData.get('email')),
    phone: str(formData.get('phone')),
    skype: str(formData.get('skype')),
    im: str(formData.get('im')),
    clientId: Number(formData.get('clientId')),
    contactTypeId: Number(formData.get('contactTypeId')),
  })
}

export async function createContact(formData: FormData) {
  await prisma.contact.create({ data: parse(formData) })
  revalidatePath('/contacts')
  redirect('/contacts')
}

export async function updateContact(id: number, formData: FormData) {
  await prisma.contact.update({ where: { id }, data: parse(formData) })
  revalidatePath('/contacts')
  redirect('/contacts')
}

export async function deleteContact(id: number) {
  await prisma.contact.delete({ where: { id } })
  revalidatePath('/contacts')
  redirect('/contacts')
}
