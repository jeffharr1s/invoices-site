import type { Client, ContactType, Contact } from '@prisma/client'
import { Button, Field, Input, Select, LinkButton } from '@/components/ui'

export function ContactForm({
  action,
  clients,
  contactTypes,
  contact,
}: {
  action: (formData: FormData) => void | Promise<void>
  clients: Client[]
  contactTypes: ContactType[]
  contact?: Contact
}) {
  return (
    <form action={action} className="max-w-xl space-y-4">
      <Field label="Name">
        <Input name="name" defaultValue={contact?.name ?? ''} required />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Client">
          <Select name="clientId" defaultValue={contact?.clientId ?? ''} required>
            <option value="" disabled>
              — select —
            </option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Type">
          <Select name="contactTypeId" defaultValue={contact?.contactTypeId ?? ''} required>
            <option value="" disabled>
              — select —
            </option>
            {contactTypes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Title">
        <Input name="title" defaultValue={contact?.title ?? ''} />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Email">
          <Input name="email" type="email" defaultValue={contact?.email ?? ''} />
        </Field>
        <Field label="Phone">
          <Input name="phone" defaultValue={contact?.phone ?? ''} />
        </Field>
        <Field label="Skype">
          <Input name="skype" defaultValue={contact?.skype ?? ''} />
        </Field>
        <Field label="IM">
          <Input name="im" defaultValue={contact?.im ?? ''} />
        </Field>
      </div>

      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <LinkButton href="/contacts" variant="secondary">
          Cancel
        </LinkButton>
      </div>
    </form>
  )
}
