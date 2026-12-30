import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

export function createPrisma() {
  let connectionString = process.env.DATABASE_URL;
  const ca = process.env.DATABASE_CA_CERT;
  if (ca && connectionString) {
    // node-postgres lets URL ssl params override the ssl object, so drop them.
    const url = new URL(connectionString);
    url.searchParams.delete('sslmode');
    connectionString = url.toString();
  }
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, ...(ca ? { ssl: { ca: ca.replace(/\\n/g, '\n') } } : {}) }),
  });
}
