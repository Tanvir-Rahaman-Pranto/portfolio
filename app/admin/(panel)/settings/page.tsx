import Link from 'next/link';
import { saveSettings } from '@/app/admin/actions';
import { RecordForm } from '@/components/admin/Fields';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { settingsFields } from '@/lib/resources';

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await db.siteSettings.findUniqueOrThrow({ where: { id: 1 } });
  return (
    <>
      <h1>Website settings</h1>
      <p className="muted">Also manage: <Link href="/admin/social-links">social links</Link> · <Link href="/admin/resume">resume PDF</Link> · <Link href="/admin/profile">GitHub and LinkedIn URLs</Link></p>
      <RecordForm fields={settingsFields} values={settings} action={saveSettings} submit="Save settings" />
    </>
  );
}
