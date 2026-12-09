import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const newPassword = String(process.argv[2] || process.env.SEED_ADMIN_PASSWORD || '').trim();
  const username = String(process.argv[3] || process.env.SEED_ADMIN_USERNAME || 'owais').trim();

  if (newPassword.length < 6) {
    console.error('Usage: npm run admin:reset -- <newPassword> [username]');
    console.error('Password must be at least 6 characters.');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  await prisma.admin.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });

  await prisma.loginAttempt.deleteMany({});
  console.log(`Admin password updated for "${username}" and login rate-limit attempts cleared.`);
}

main()
  .catch((err) => {
    console.error('Admin reset failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
