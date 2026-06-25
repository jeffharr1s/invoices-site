import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { company } from '@/lib/company'
import { PrintButton } from '@/components/PrintButton'
import { LinkButton } from '@/components/ui'
import { money, date, hours as fmtHours, INVOICE_STATUS_LABELS } from '@/lib/format'

export default async function InvoicePrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const invoice = await prisma.invoice.findUnique({
    where: { id: Number(id) },
    include: { client: true, lines: true },
  })
  if (!invoice) notFound()

  return (
    <div className="mx-auto max-w-2xl">
      {/* Toolbar — hidden when printing */}
      <div className="mb-6 flex items-center justify-between print:hidden">
        <LinkButton href={`/invoices/${invoice.id}`} variant="secondary">
          ← Back
        </LinkButton>
        <PrintButton />
      </div>

      {/* Document */}
      <article className="rounded-lg border border-gray-200 bg-white p-10 print:border-0 print:p-0">
        <header className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
            {company.address && <p className="text-sm text-gray-500">{company.address}</p>}
            {company.email && <p className="text-sm text-gray-500">{company.email}</p>}
          </div>
          <div className="text-right">
            <h2 className="text-xl font-semibold text-gray-900">INVOICE</h2>
            <p className="text-sm text-gray-600">{invoice.number}</p>
            <p className="text-sm text-gray-500">{INVOICE_STATUS_LABELS[invoice.status]}</p>
          </div>
        </header>

        <section className="mb-8 flex justify-between text-sm">
          <div>
            <p className="font-medium text-gray-500">Bill to</p>
            <p className="text-gray-900">{invoice.client.name}</p>
          </div>
          <div className="text-right text-gray-600">
            <p>Issued: {date(invoice.issueDate)}</p>
            {invoice.dueDate && <p>Due: {date(invoice.dueDate)}</p>}
          </div>
        </section>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-gray-300 text-left text-gray-500">
              <th className="py-2 font-medium">Description</th>
              <th className="py-2 text-right font-medium">Hours</th>
              <th className="py-2 text-right font-medium">Rate</th>
              <th className="py-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((line) => (
              <tr key={line.id} className="border-b border-gray-200">
                <td className="py-2">{line.description}</td>
                <td className="py-2 text-right">{fmtHours(line.quantity)}</td>
                <td className="py-2 text-right">{money(line.unitRate)}</td>
                <td className="py-2 text-right">{money(line.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="py-3 text-right font-medium">
                Total
              </td>
              <td className="py-3 text-right text-lg font-bold">{money(invoice.total)}</td>
            </tr>
          </tfoot>
        </table>

        {invoice.notes && (
          <section className="mt-8 text-sm text-gray-600">
            <p className="font-medium text-gray-500">Notes</p>
            <p className="whitespace-pre-line">{invoice.notes}</p>
          </section>
        )}
      </article>

      <p className="mt-6 text-center text-xs text-gray-400 print:hidden">
        Use your browser&apos;s print dialog and choose &ldquo;Save as PDF&rdquo;.{' '}
        <Link href={`/invoices/${invoice.id}`} className="underline">
          Back to invoice
        </Link>
      </p>
    </div>
  )
}
