import { GithubPanel } from '@/components/admin/Panels';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { getGithub } from '@/lib/github';

export default async function GithubPage() {
  await requireAdmin();
  const settings = await db.siteSettings.findUniqueOrThrow({ where: { id: 1 } });
  const [data, flags, projects] = await Promise.all([
    getGithub(settings.githubUsername), db.githubRepoSetting.findMany(), db.project.findMany({ select: { id: true, repoFullName: true } }),
  ]);
  const rows = data.repos.map((repo) => {
    const flag = flags.find((f) => f.fullName === repo.fullName);
    return { fullName: repo.fullName, name: repo.name, language: repo.language, stars: repo.stars, featured: !!flag?.featured, hidden: !!flag?.hidden, projectId: projects.find((p) => p.repoFullName === repo.fullName)?.id ?? null };
  });
  return (
    <>
      <h1>GitHub</h1>
      <p className="muted">Account <strong>{settings.githubUsername}</strong>{data.fetchedAt && ` · last synced ${data.fetchedAt.toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })}`}. To link a repository to a project, open the project and choose it under “Linked GitHub repository”.</p>
      {data.error && <p className="panel notice" role="alert">{data.error} {data.repos.length > 0 && 'Showing the last successful copy.'}</p>}
      <GithubPanel rows={rows} />
    </>
  );
}
