import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';

const when = (date: Date) => date.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' });

export default async function Overview() {
  await requireAdmin();
  const [projects, featured, skills, certificates, messages, unread, settings, activity] = await Promise.all([
    db.project.count(), db.project.count({ where: { featured: true } }), db.skill.count(), db.certificate.count(),
    db.contactMessage.count(), db.contactMessage.count({ where: { read: false } }),
    db.siteSettings.findUnique({ where: { id: 1 } }),
    db.adminActivityLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
  ]);
  const github = settings ? await db.githubCache.findUnique({ where: { username: settings.githubUsername } }) : null;
  const stats = [
    ['Total projects', projects, 'projects'], ['Featured projects', featured, 'projects'], ['Total skills', skills, 'skills'],
    ['Certificates', certificates, 'certificates'], [`Messages (${unread} unread)`, messages, 'messages'],
  ] as const;
  return (
    <>
      <h1>Overview</h1>
      <div className="stats">{stats.map(([label, value, href]) => <Link key={label} href={`/admin/${href}`} className="panel"><strong>{value}</strong><span>{label}</span></Link>)}</div>
      <section className="panel">
        <h2>GitHub synchronization</h2>
        <p>{!github ? 'Not synced yet.' : github.lastError ? `Last attempt failed: ${github.lastError}` : `Healthy — ${(github.repos as unknown[]).length} repositories.`}</p>
        {github?.fetchedAt && <p className="muted">Last successful sync: {when(github.fetchedAt)}</p>}
        <Link className="btn" href="/admin/github">Manage GitHub</Link>
      </section>
      {!settings?.resumeUrl && <section className="panel notice">No resume uploaded yet. <Link href="/admin/resume">Upload your PDF</Link> to show the download button.</section>}
      <section className="panel">
        <h2>Recent activity</h2>
        {!activity.length ? <p className="empty">No activity yet.</p> : (
          <ul className="activity">{activity.map((a) => <li key={a.id}><span>{a.action} {a.entity}{a.detail && `: ${a.detail}`}</span><time>{when(a.createdAt)}</time></li>)}</ul>
        )}
      </section>
    </>
  );
}
