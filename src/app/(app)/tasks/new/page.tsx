import { prisma } from '@/lib/prisma'
import { createTask } from '@/lib/actions/tasks'
import { PageHeader } from '@/components/ui'
import { TaskForm } from '../_form'

export default async function NewTaskPage() {
  const clients = await prisma.client.findMany({ orderBy: { name: 'asc' } })
  return (
    <div>
      <PageHeader title="New task" />
      <TaskForm action={createTask} clients={clients} />
    </div>
  )
}
