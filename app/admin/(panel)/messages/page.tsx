import { Messages } from '@/components/admin/Panels';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';

export default async function MessagesPage() {
  await requireAdmin();
  const messages = await db.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
  return (
    <>
      <h1>Messages</h1>
      <Messages items={messages.map((m) => ({ id: m.id, name: m.name, email: m.email, subject: m.subject, message: m.message, read: m.read, date: m.createdAt.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }) }))} />
    </>
  );
}
