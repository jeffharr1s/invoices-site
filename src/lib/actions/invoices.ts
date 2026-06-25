'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { generateInvoiceForClient, NoBillableWorkError } from '@/lib/invoices'
import { prisma } from '@/lib/prisma'
import type { InvoiceStatus } from '@prisma/client'

export async function generateInvoice(clientId: number) {
  let invoiceId: number
  try {
    const invoice = await generateInvoiceForClient(clientId)
    invoiceId = invoice.id
  } catch (e) {
    if (e instanceof NoBillableWorkError) {
      redirect(`/clients/${clientId}?error=no-billable-work`)
    }
    throw e
  }
  revalidatePath('/invoices')
  revalidatePath(`/clients/${clientId}`)
  redirect(`/invoices/${invoiceId}`)
}

export async function setInvoiceStatus(id: number, status: InvoiceStatus) {
  await prisma.invoice.update({ where: { id }, data: { status } })
  revalidatePath(`/invoices/${id}`)
  revalidatePath('/invoices')
}
