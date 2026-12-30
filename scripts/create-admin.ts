import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { createPrisma } from '../lib/prisma';

// Creates the admin account, or resets its password. There is no public sign-up.
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!email || !email.includes('@')) throw new Error('Set ADMIN_EMAIL.');
  if (password.length < 12 || Buffer.byteLength(password) > 72) throw new Error('ADMIN_PASSWORD must be 12–72 characters.');
  const db = createPrisma();
  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await db.adminUser.upsert({ where: { email }, create: { email, passwordHash }, update: { passwordHash } });
  await db.session.deleteMany({ where: { adminId: admin.id } });
  await db.$disconnect();
  console.log(`Admin ready: ${email}. Now remove ADMIN_PASSWORD from your .env file.`);
}

main().catch((error) => { console.error(error.message); process.exit(1); });
