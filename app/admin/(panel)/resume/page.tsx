import { ResumePanel } from '@/components/admin/Panels';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';

export default async function ResumePage() {
  await requireAdmin();
  const settings = await db.siteSettings.findUnique({ where: { id: 1 } });
  const current = settings?.resumeUrl ? { name: settings.resumeName ?? 'resume.pdf', updated: settings.resumeUpdatedAt?.toLocaleDateString('en-GB') ?? '' } : null;
  return <><h1>Resume</h1><ResumePanel current={current} /></>;
}
