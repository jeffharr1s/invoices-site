import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { updateContact, deleteContact } from '@/lib/actions/contacts'
import { PageHeader, Button } from '@/components/ui'
import { ContactForm } from '../../_form'

export default async function EditContactPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const contactId = Number(id)
  const [contact, clients, contactTypes] = await Promise.all([
    prisma.contact.findUnique({ where: { id: contactId } }),
    prisma.client.findMany({ orderBy: { name: 'asc' } }),
    prisma.contactType.findMany({ orderBy: { name: 'asc' } }),
  ])
  if (!contact) notFound()

  return (
    <div className="space-y-6">
      <PageHeader title={`Edit ${contact.name}`} />
      <ContactForm
        action={updateContact.bind(null, contactId)}
        clients={clients}
        contactTypes={contactTypes}
        contact={contact}
      />
      <form action={deleteContact.bind(null, contactId)}>
        <Button type="submit" variant="danger">
          Delete contact
        </Button>
      </form>
    </div>
  )
}
