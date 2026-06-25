import type { ClientType, Client } from '@prisma/client'
import { Button, Field, Input, Select, LinkButton } from '@/components/ui'

export function ClientForm({
  action,
  clientTypes,
  client,
}: {
  action: (formData: FormData) => void | Promise<void>
  clientTypes: ClientType[]
  client?: Client
}) {
  return (
    <form action={action} className="max-w-md space-y-4">
      <Field label="Name">
        <Input name="name" defaultValue={client?.name ?? ''} required />
      </Field>
      <Field label="Type">
        <Select name="clientTypeId" defaultValue={client?.clientTypeId ?? ''}>
          <option value="">— none —</option>
          {clientTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
      </Field>
      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <LinkButton href="/clients" variant="secondary">
          Cancel
        </LinkButton>
      </div>
    </form>
  )
}
