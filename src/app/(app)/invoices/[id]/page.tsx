import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { setInvoiceStatus } from '@/lib/actions/invoices'
import { Button, Card, PageHeader, Badge, LinkButton } from '@/components/ui'
import { money, date, hours as fmtHours, INVOICE_STATUS_LABELS } from '@/lib/format'
import type { InvoiceStatus } from '@prisma/client'

const NEXT_STATUSES: InvoiceStatus[] = ['SENT', 'PAID', 'VOID']

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const invoice = await prisma.invoice.findUnique({
    where: { id: Number(id) },
    include: { client: true, lines: true },
  })
  if (!invoice) notFound()

  return (
    <div className="space-y-6">
      <PageHeader
        title={invoice.number}
        action={
          <div className="flex items-center gap-3">
            <Badge>{INVOICE_STATUS_LABELS[invoice.status]}</Badge>
            <LinkButton href={`/invoices/${invoice.id}/print`} variant="secondary">
              View / Print
            </LinkButton>
          </div>
        }
      />

      <Card>
        <div className="mb-4 flex justify-between text-sm text-gray-600">
          <div>
            <div className="font-medium text-gray-900">
              <Link href={`/clients/${invoice.clientId}`} className="text-blue-600 hover:underline">
                {invoice.client.name}
              </Link>
            </div>
            <div>Issued {date(invoice.issueDate)}</div>
            {invoice.dueDate && <div>Due {date(invoice.dueDate)}</div>}
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-500">
              <th className="py-2 font-medium">Description</th>
              <th className="py-2 text-right font-medium">Hours</th>
              <th className="py-2 text-right font-medium">Rate</th>
              <th className="py-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((line) => (
              <tr key={line.id} className="border-b border-gray-100 last:border-0">
                <td className="py-2">{line.description}</td>
                <td className="py-2 text-right">{fmtHours(line.quantity)}</td>
                <td className="py-2 text-right">{money(line.unitRate)}</td>
                <td className="py-2 text-right">{money(line.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="py-2 text-right font-medium">
                Total
              </td>
              <td className="py-2 text-right font-semibold">{money(invoice.total)}</td>
            </tr>
          </tfoot>
        </table>
      </Card>

      <div className="flex gap-2">
        {NEXT_STATUSES.filter((s) => s !== invoice.status).map((status) => (
          <form key={status} action={setInvoiceStatus.bind(null, invoice.id, status)}>
            <Button type="submit" variant="secondary">
              Mark {INVOICE_STATUS_LABELS[status]}
            </Button>
          </form>
        ))}
      </div>
    </div>
  )
}
