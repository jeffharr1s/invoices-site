import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { deleteTask } from '@/lib/actions/tasks'
import { addWorkLog, deleteWorkLog } from '@/lib/actions/workLogs'
import { Button, Card, LinkButton, PageHeader, Badge, Field, Input } from '@/components/ui'
import { STATUS_LABELS, COMPLEXITY_LABELS, date, money, hours as fmtHours } from '@/lib/format'

function dateTimeLocal(d: Date): string {
  // Pre-fill helper: local "YYYY-MM-DDTHH:mm".
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default async function TaskDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams
  const taskId = Number(id)

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { client: true, workLogs: { orderBy: { startAt: 'desc' } } },
  })
  if (!task) notFound()

  const totalHours = task.workLogs.reduce((sum, w) => sum + Number(w.hours), 0)
  const now = new Date()

  return (
    <div className="space-y-6">
      <PageHeader
        title={task.name}
        action={
          <div className="flex gap-2">
            <LinkButton href={`/tasks/${task.id}/edit`} variant="secondary">
              Edit
            </LinkButton>
            <form action={deleteTask.bind(null, task.id)}>
              <Button type="submit" variant="danger">
                Delete
              </Button>
            </form>
          </div>
        }
      />

      <Card>
        <dl className="grid grid-cols-2 gap-y-2 text-sm">
          <dt className="text-gray-500">Client</dt>
          <dd>{task.client?.name ?? '—'}</dd>
          <dt className="text-gray-500">Status</dt>
          <dd>
            <Badge>{STATUS_LABELS[task.status]}</Badge>
          </dd>
          <dt className="text-gray-500">Complexity</dt>
          <dd>{COMPLEXITY_LABELS[task.complexity]}</dd>
          <dt className="text-gray-500">Rate</dt>
          <dd>{task.rate ? money(task.rate) : '—'}</dd>
          <dt className="text-gray-500">Due</dt>
          <dd>{date(task.dueDate)}</dd>
          <dt className="text-gray-500">Total hours</dt>
          <dd>{fmtHours(totalHours)}</dd>
        </dl>
        {task.description && <p className="mt-4 whitespace-pre-line text-sm text-gray-700">{task.description}</p>}
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-medium">Work logs</h2>
        {error === 'bad-range' && (
          <p className="mb-3 rounded-md bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
            End time must be after start time.
          </p>
        )}

        {task.workLogs.length === 0 ? (
          <p className="text-sm text-gray-500">No work logged yet.</p>
        ) : (
          <table className="mb-4 w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="py-2 font-medium">Start</th>
                <th className="py-2 font-medium">End</th>
                <th className="py-2 font-medium">Hours</th>
                <th className="py-2 font-medium">Billed</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {task.workLogs.map((w) => (
                <tr key={w.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2">{new Date(w.startAt).toLocaleString()}</td>
                  <td className="py-2">{new Date(w.endAt).toLocaleString()}</td>
                  <td className="py-2">{fmtHours(w.hours)}</td>
                  <td className="py-2">{w.invoiceLineId ? <Badge>billed</Badge> : '—'}</td>
                  <td className="py-2 text-right">
                    {!w.invoiceLineId && (
                      <form action={deleteWorkLog.bind(null, w.id, task.id)}>
                        <button className="text-sm text-red-600 hover:underline">Delete</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <form action={addWorkLog.bind(null, task.id)} className="flex items-end gap-3">
          <Field label="Start">
            <Input name="startAt" type="datetime-local" defaultValue={dateTimeLocal(now)} required />
          </Field>
          <Field label="End">
            <Input name="endAt" type="datetime-local" defaultValue={dateTimeLocal(now)} required />
          </Field>
          <Button type="submit">Add</Button>
        </form>
      </Card>
    </div>
  )
}
