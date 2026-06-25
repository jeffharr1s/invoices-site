import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/actions/clients'
import { PageHeader } from '@/components/ui'
import { ClientForm } from '../_form'

export default async function NewClientPage() {
  const clientTypes = await prisma.clientType.findMany({ orderBy: { name: 'asc' } })
  return (
    <div>
      <PageHeader title="New client" />
      <ClientForm action={createClient} clientTypes={clientTypes} />
    </div>
  )
}
