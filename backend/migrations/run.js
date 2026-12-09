import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PrismaClient } from '@prisma/client';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const prisma = new PrismaClient();

async function runMigrations() {
  const files = (await fs.readdir(__dirname))
    .filter((f) => /^\d+_.*\.js$/.test(f))
    .sort();

  const applied = new Set(
    (await prisma.migration.findMany({ select: { name: true } })).map((m) => m.name)
  );

  let executed = 0;
  for (const file of files) {
    const name = file.replace(/\.js$/, '');
    if (applied.has(name)) {
      console.log(`[skip] ${name} (already applied)`);
      continue;
    }

    const mod = await import(pathToFileURL(path.join(__dirname, file)).href);
    if (typeof mod.up !== 'function') {
      throw new Error(`Migration ${file} must export an async up(prisma) function.`);
    }

    console.log(`[run]  ${name}...`);
    await mod.up(prisma);
    await prisma.migration.create({ data: { name } });
    console.log(`[done] ${name}`);
    executed += 1;
  }

  console.log(
    executed > 0
      ? `Completed ${executed} MongoDB migration(s).`
      : 'All MongoDB migrations are already up to date.'
  );
}

runMigrations()
  .catch((err) => {
    console.error('MongoDB migration failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
