'use client'

import { useActionState } from 'react'
import { login } from '@/lib/actions/auth'
import { Button, Card, Field, Input } from '@/components/ui'

export default function LoginPage() {
  const [error, formAction, pending] = useActionState(login, undefined)

  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 p-6">
      <Card className="w-full max-w-sm">
        <h1 className="mb-1 text-xl font-semibold text-gray-900">Sign in</h1>
        <p className="mb-5 text-sm text-gray-500">Invoices &amp; time tracking</p>
        <form action={formAction} className="space-y-4">
          <Field label="Email">
            <Input name="email" type="email" autoComplete="email" required />
          </Field>
          <Field label="Password">
            <Input name="password" type="password" autoComplete="current-password" required />
          </Field>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </Card>
    </main>
  )
}
