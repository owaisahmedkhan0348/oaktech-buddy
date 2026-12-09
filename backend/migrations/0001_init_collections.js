/**
 * Baseline migration: verifies MongoDB connectivity after `npx prisma db push`
 * has created collections and unique/secondary indexes.
 */
export async function up(prisma) {
  await prisma.$runCommandRaw({ ping: 1 });
}
