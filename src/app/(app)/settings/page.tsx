import { prisma } from '@/lib/prisma'
import {
  createClientType,
  renameClientType,
  deleteClientType,
} from '@/lib/actions/clientTypes'
import {
  createContactType,
  renameContactType,
  deleteContactType,
} from '@/lib/actions/contactTypes'
import { Card, PageHeader, Button, Input } from '@/components/ui'

interface TypeRow {
  id: number
  name: string
}

function TypeManager({
  title,
  rows,
  create,
  rename,
  remove,
}: {
  title: string
  rows: TypeRow[]
  create: (formData: FormData) => void | Promise<void>
  rename: (id: number, formData: FormData) => void | Promise<void>
  remove: (id: number) => void | Promise<void>
}) {
  return (
    <Card>
      <h2 className="mb-3 text-lg font-medium">{title}</h2>
      <ul className="mb-4 space-y-2">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center gap-2">
            <form action={rename.bind(null, row.id)} className="flex flex-1 items-center gap-2">
              <Input name="name" defaultValue={row.name} className="flex-1" />
              <Button type="submit" variant="secondary">
                Save
              </Button>
            </form>
            <form action={remove.bind(null, row.id)}>
              <Button type="submit" variant="danger">
                Delete
              </Button>
            </form>
          </li>
        ))}
        {rows.length === 0 && <li className="text-sm text-gray-500">None yet.</li>}
      </ul>
      <form action={create} className="flex items-center gap-2">
        <Input name="name" placeholder="New name…" className="flex-1" required />
        <Button type="submit">Add</Button>
      </form>
    </Card>
  )
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const [clientTypes, contactTypes] = await Promise.all([
    prisma.clientType.findMany({ orderBy: { name: 'asc' } }),
    prisma.contactType.findMany({ orderBy: { name: 'asc' } }),
  ])

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" />

      {error?.endsWith('-in-use') && (
        <p className="rounded-md bg-yellow-50 px-4 py-2 text-sm text-yellow-800">
          That type is still in use and can&apos;t be deleted. Reassign its records first.
        </p>
      )}

      <div className="grid grid-cols-2 gap-6">
        <TypeManager
          title="Client types"
          rows={clientTypes}
          create={createClientType}
          rename={renameClientType}
          remove={deleteClientType}
        />
        <TypeManager
          title="Contact types"
          rows={contactTypes}
          create={createContactType}
          rename={renameContactType}
          remove={deleteContactType}
        />
      </div>
    </div>
  )
}
