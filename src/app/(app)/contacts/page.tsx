import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Card, PageHeader, LinkButton } from '@/components/ui'
import { formatPhone } from '@/lib/domain/phone'

export default async function ContactsPage() {
  const contacts = await prisma.contact.findMany({
    orderBy: { name: 'asc' },
    include: { client: true, contactType: true },
  })

  return (
    <div>
      <PageHeader
        title="Contacts"
        action={<LinkButton href="/contacts/new">New contact</LinkButton>}
      />
      <Card>
        {contacts.length === 0 ? (
          <p className="text-sm text-gray-500">No contacts yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="py-2 font-medium">Name</th>
                <th className="py-2 font-medium">Client</th>
                <th className="py-2 font-medium">Type</th>
                <th className="py-2 font-medium">Email</th>
                <th className="py-2 font-medium">Phone</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2">
                    {c.name}
                    {c.title ? <span className="text-gray-400"> · {c.title}</span> : null}
                  </td>
                  <td className="py-2 text-gray-600">{c.client?.name ?? '—'}</td>
                  <td className="py-2 text-gray-600">{c.contactType?.name ?? '—'}</td>
                  <td className="py-2 text-gray-600">{c.email ?? '—'}</td>
                  <td className="py-2 text-gray-600">{formatPhone(c.phone)}</td>
                  <td className="py-2 text-right">
                    <Link href={`/contacts/${c.id}/edit`} className="text-blue-600 hover:underline">
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
