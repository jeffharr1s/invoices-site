import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { updateTask } from '@/lib/actions/tasks'
import { PageHeader } from '@/components/ui'
import { TaskForm } from '../../_form'

export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const taskId = Number(id)
  const [task, clients] = await Promise.all([
    prisma.task.findUnique({ where: { id: taskId } }),
    prisma.client.findMany({ orderBy: { name: 'asc' } }),
  ])
  if (!task) notFound()

  return (
    <div>
      <PageHeader title={`Edit ${task.name}`} />
      <TaskForm action={updateTask.bind(null, taskId)} clients={clients} task={task} />
    </div>
  )
}
