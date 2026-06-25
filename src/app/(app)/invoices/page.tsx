import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Card, PageHeader, Badge } from '@/components/ui'
import { money, date, INVOICE_STATUS_LABELS } from '@/lib/format'

export default async function InvoicesPage() {
  const invoices = await prisma.invoice.findMany({
    orderBy: { issueDate: 'desc' },
    include: { client: true },
  })

  return (
    <div>
      <PageHeader title="Invoices" />
      <Card>
        {invoices.length === 0 ? (
          <p className="text-sm text-gray-500">
            No invoices yet. Generate one from a client&apos;s page.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="py-2 font-medium">Number</th>
                <th className="py-2 font-medium">Client</th>
                <th className="py-2 font-medium">Issued</th>
                <th className="py-2 font-medium">Total</th>
                <th className="py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2">
                    <Link href={`/invoices/${inv.id}`} className="text-blue-600 hover:underline">
                      {inv.number}
                    </Link>
                  </td>
                  <td className="py-2 text-gray-600">{inv.client.name}</td>
                  <td className="py-2 text-gray-600">{date(inv.issueDate)}</td>
                  <td className="py-2 text-gray-600">{money(inv.total)}</td>
                  <td className="py-2">
                    <Badge>{INVOICE_STATUS_LABELS[inv.status]}</Badge>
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
