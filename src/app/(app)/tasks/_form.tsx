import type { Client, Task } from '@prisma/client'
import { Button, Field, Input, Select, Textarea, LinkButton } from '@/components/ui'
import { STATUS_LABELS, COMPLEXITY_LABELS } from '@/lib/format'

function dateValue(d: Date | null | undefined): string {
  return d ? new Date(d).toISOString().slice(0, 10) : ''
}

export function TaskForm({
  action,
  clients,
  task,
}: {
  action: (formData: FormData) => void | Promise<void>
  clients: Client[]
  task?: Task
}) {
  return (
    <form action={action} className="max-w-xl space-y-4">
      <Field label="Name">
        <Input name="name" defaultValue={task?.name ?? ''} required />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Client">
          <Select name="clientId" defaultValue={task?.clientId ?? ''}>
            <option value="">— none —</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Hourly rate">
          <Input name="rate" type="number" step="0.01" min="0" defaultValue={task?.rate?.toString() ?? ''} />
        </Field>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Field label="Status">
          <Select name="status" defaultValue={task?.status ?? 'NOT_STARTED'}>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Complexity">
          <Select name="complexity" defaultValue={task?.complexity ?? 'NOT_ESTIMATED'}>
            {Object.entries(COMPLEXITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Due date">
          <Input name="dueDate" type="date" defaultValue={dateValue(task?.dueDate)} />
        </Field>
      </div>

      <Field label="Description">
        <Textarea name="description" rows={3} defaultValue={task?.description ?? ''} />
      </Field>
      <Field label="Notes">
        <Textarea name="notes" rows={2} defaultValue={task?.notes ?? ''} />
      </Field>

      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <LinkButton href="/tasks" variant="secondary">
          Cancel
        </LinkButton>
      </div>
    </form>
  )
}
