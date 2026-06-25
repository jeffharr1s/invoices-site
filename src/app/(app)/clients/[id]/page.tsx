import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { deleteClient } from '@/lib/actions/clients'
import { generateInvoice } from '@/lib/actions/invoices'
import { Button, Card, LinkButton, PageHeader, Badge } from '@/components/ui'
import { money, date, INVOICE_STATUS_LABELS, STATUS_LABELS } from '@/lib/format'

export default async function ClientDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams
  const clientId = Number(id)

  const client = await prisma.client.findUnique({
    where: { id: clientId },
    include: {
      clientType: true,
      contacts: { include: { contactType: true }, orderBy: { name: 'asc' } },
      tasks: { orderBy: { createdAt: 'desc' } },
      invoices: { orderBy: { issueDate: 'desc' } },
    },
  })
  if (!client) notFound()

  return (
    <div className="space-y-6">
      <PageHeader
        title={client.name}
        action={
          <div className="flex gap-2">
            <LinkButton href={`/clients/${client.id}/edit`} variant="secondary">
              Edit
            </LinkButton>
            <form action={generateInvoice.bind(null, client.id)}>
              <Button type="submit">Generate invoice</Button>
            </form>
          </div>
        }
      />

      {error === 'no-billable-work' && (
        <p className="rounded-md bg-yellow-50 px-4 py-2 text-sm text-yellow-800">
          No unbilled work logs to invoice for this client.
        </p>
      )}

      <Card>
        <p className="text-sm text-gray-600">
          Type: {client.clientType?.name ?? '—'}
        </p>
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-medium">Tasks</h2>
        {client.tasks.length === 0 ? (
          <p className="text-sm text-gray-500">No tasks.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {client.tasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between">
                <Link href={`/tasks/${t.id}`} className="text-blue-600 hover:underline">
                  {t.name}
                </Link>
                <Badge>{STATUS_LABELS[t.status]}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-medium">Contacts</h2>
        {client.contacts.length === 0 ? (
          <p className="text-sm text-gray-500">No contacts.</p>
        ) : (
          <ul className="space-y-1 text-sm text-gray-700">
            {client.contacts.map((c) => (
              <li key={c.id}>
                {c.name}
                {c.title ? `, ${c.title}` : ''} {c.email ? `· ${c.email}` : ''}{' '}
                <span className="text-gray-400">({c.contactType?.name ?? 'contact'})</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-medium">Invoices</h2>
        {client.invoices.length === 0 ? (
          <p className="text-sm text-gray-500">No invoices.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {client.invoices.map((inv) => (
              <li key={inv.id} className="flex items-center justify-between">
                <Link href={`/invoices/${inv.id}`} className="text-blue-600 hover:underline">
                  {inv.number}
                </Link>
                <span className="text-gray-600">
                  {date(inv.issueDate)} · {money(inv.total)} ·{' '}
                  <Badge>{INVOICE_STATUS_LABELS[inv.status]}</Badge>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <form action={deleteClient.bind(null, client.id)}>
        <Button type="submit" variant="danger">
          Delete client
        </Button>
      </form>
    </div>
  )
}
