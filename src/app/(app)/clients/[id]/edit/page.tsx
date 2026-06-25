import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { updateClient } from '@/lib/actions/clients'
import { PageHeader } from '@/components/ui'
import { ClientForm } from '../../_form'

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const clientId = Number(id)
  const [client, clientTypes] = await Promise.all([
    prisma.client.findUnique({ where: { id: clientId } }),
    prisma.clientType.findMany({ orderBy: { name: 'asc' } }),
  ])
  if (!client) notFound()

  return (
    <div>
      <PageHeader title={`Edit ${client.name}`} />
      <ClientForm action={updateClient.bind(null, clientId)} clientTypes={clientTypes} client={client} />
    </div>
  )
}
