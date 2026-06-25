import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'

// Standalone client (this script runs outside Next.js).
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
  // Lookup tables (mirrors legacy/db/seeds.rb).
  const names = ['Uncategorized', 'Individual', 'Company']
  for (const name of names) {
    await prisma.clientType.upsert({
      where: { id: names.indexOf(name) + 1 },
      update: {},
      create: { name },
    })
    await prisma.contactType.upsert({
      where: { id: names.indexOf(name) + 1 },
      update: {},
      create: { name },
    })
  }

  // Admin user. Change the password after first login.
  const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@example.com'
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'moneyvate'
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: 'Admin',
      passwordHash: await bcrypt.hash(password, 10),
    },
  })

  console.log(`Seeded lookup types and admin user (${email}).`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
