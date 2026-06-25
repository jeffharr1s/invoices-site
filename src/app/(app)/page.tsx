import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { calculatePriority } from '@/lib/domain/priority'
import { Card, PageHeader, Badge } from '@/components/ui'
import { STATUS_LABELS, COMPLEXITY_LABELS, date } from '@/lib/format'

export default async function DashboardPage() {
  const [openTasks, clientCount, draftInvoices] = await Promise.all([
    prisma.task.findMany({
      where: { status: { not: 'FINISHED' } },
      include: { client: true },
    }),
    prisma.client.count(),
    prisma.invoice.count({ where: { status: 'DRAFT' } }),
  ])

  // Priority depends on "now", so rank live rather than trusting the cached column.
  const ranked = openTasks
    .map((t) => ({ task: t, score: calculatePriority(t, new Date()) }))
    .sort((a, b) => b.score - a.score)

  return (
    <div>
      <PageHeader title="Dashboard" />

      <div className="mb-6 grid grid-cols-3 gap-4">
        <Stat label="Open tasks" value={openTasks.length} />
        <Stat label="Clients" value={clientCount} />
        <Stat label="Draft invoices" value={draftInvoices} />
      </div>

      <Card>
        <h2 className="mb-4 text-lg font-medium text-gray-900">Tasks by priority</h2>
        {ranked.length === 0 ? (
          <p className="text-sm text-gray-500">No open tasks. 🎉</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="py-2 font-medium">Priority</th>
                <th className="py-2 font-medium">Task</th>
                <th className="py-2 font-medium">Client</th>
                <th className="py-2 font-medium">Status</th>
                <th className="py-2 font-medium">Complexity</th>
                <th className="py-2 font-medium">Due</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map(({ task, score }) => (
                <tr key={task.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2">
                    <Badge>{score}</Badge>
                  </td>
                  <td className="py-2">
                    <Link href={`/tasks/${task.id}`} className="text-blue-600 hover:underline">
                      {task.name}
                    </Link>
                  </td>
                  <td className="py-2 text-gray-600">{task.client?.name ?? '—'}</td>
                  <td className="py-2 text-gray-600">{STATUS_LABELS[task.status]}</td>
                  <td className="py-2 text-gray-600">{COMPLEXITY_LABELS[task.complexity]}</td>
                  <td className="py-2 text-gray-600">{date(task.dueDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <div className="text-3xl font-semibold text-gray-900">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </Card>
  )
}
