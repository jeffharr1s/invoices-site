import Link from 'next/link'
import { auth } from '@/auth'
import { logout } from '@/lib/actions/auth'

const NAV = [
  { href: '/', label: 'Dashboard' },
  { href: '/clients', label: 'Clients' },
  { href: '/contacts', label: 'Contacts' },
  { href: '/tasks', label: 'Tasks' },
  { href: '/invoices', label: 'Invoices' },
  { href: '/settings', label: 'Settings' },
]

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-gray-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <nav className="flex items-center gap-6">
            <Link href="/" className="font-semibold text-gray-900">
              Invoices
            </Link>
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm text-gray-600 hover:text-gray-900">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <span>{session?.user?.email}</span>
            <form action={logout}>
              <button className="text-gray-600 hover:text-gray-900">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">{children}</main>
    </div>
  )
}
