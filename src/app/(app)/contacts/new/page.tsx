import { prisma } from '@/lib/prisma'
import { createContact } from '@/lib/actions/contacts'
import { PageHeader } from '@/components/ui'
import { ContactForm } from '../_form'

export default async function NewContactPage() {
  const [clients, contactTypes] = await Promise.all([
    prisma.client.findMany({ orderBy: { name: 'asc' } }),
    prisma.contactType.findMany({ orderBy: { name: 'asc' } }),
  ])
  return (
    <div>
      <PageHeader title="New contact" />
      <ContactForm action={createContact} clients={clients} contactTypes={contactTypes} />
    </div>
  )
}
