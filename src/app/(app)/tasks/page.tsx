import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Card, PageHeader, LinkButton, Badge } from '@/components/ui'
import { STATUS_LABELS, COMPLEXITY_LABELS, date, money } from '@/lib/format'

export default async function TasksPage() {
  const tasks = await prisma.task.findMany({
    orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    include: { client: true },
  })

  return (
    <div>
      <PageHeader title="Tasks" action={<LinkButton href="/tasks/new">New task</LinkButton>} />
      <Card>
        {tasks.length === 0 ? (
          <p className="text-sm text-gray-500">No tasks yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="py-2 font-medium">Task</th>
                <th className="py-2 font-medium">Client</th>
                <th className="py-2 font-medium">Status</th>
                <th className="py-2 font-medium">Complexity</th>
                <th className="py-2 font-medium">Rate</th>
                <th className="py-2 font-medium">Due</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2">
                    <Link href={`/tasks/${t.id}`} className="text-blue-600 hover:underline">
                      {t.name}
                    </Link>
                  </td>
                  <td className="py-2 text-gray-600">{t.client?.name ?? '—'}</td>
                  <td className="py-2">
                    <Badge>{STATUS_LABELS[t.status]}</Badge>
                  </td>
                  <td className="py-2 text-gray-600">{COMPLEXITY_LABELS[t.complexity]}</td>
                  <td className="py-2 text-gray-600">{t.rate ? money(t.rate) : '—'}</td>
                  <td className="py-2 text-gray-600">{date(t.dueDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
