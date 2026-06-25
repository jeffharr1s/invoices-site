import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Card, PageHeader, LinkButton } from '@/components/ui'

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({
    orderBy: { name: 'asc' },
    include: { clientType: true, _count: { select: { tasks: true, contacts: true } } },
  })

  return (
    <div>
      <PageHeader
        title="Clients"
        action={<LinkButton href="/clients/new">New client</LinkButton>}
      />
      <Card>
        {clients.length === 0 ? (
          <p className="text-sm text-gray-500">No clients yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="py-2 font-medium">Name</th>
                <th className="py-2 font-medium">Type</th>
                <th className="py-2 font-medium">Tasks</th>
                <th className="py-2 font-medium">Contacts</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2">
                    <Link href={`/clients/${c.id}`} className="text-blue-600 hover:underline">
                      {c.name}
                    </Link>
                  </td>
                  <td className="py-2 text-gray-600">{c.clientType?.name ?? '—'}</td>
                  <td className="py-2 text-gray-600">{c._count.tasks}</td>
                  <td className="py-2 text-gray-600">{c._count.contacts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
