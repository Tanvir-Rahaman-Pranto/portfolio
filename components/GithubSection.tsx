import { db } from '@/lib/db';
import { getGithub } from '@/lib/github';
import { GithubRepos, type PublicRepo } from './GithubRepos';

export async function loadRepos(username: string) {
  const [data, flags] = await Promise.all([getGithub(username), db.githubRepoSetting.findMany()]);
  const map = new Map(flags.map((f) => [f.fullName, f]));
  const repos: PublicRepo[] = data.repos.filter((r) => !map.get(r.fullName)?.hidden).map((r) => ({ ...r, featured: !!map.get(r.fullName)?.featured }));
  return { repos, error: data.error };
}

export async function GithubSection({ data, profileUrl }: { data: ReturnType<typeof loadRepos>; profileUrl: string }) {
  const { repos, error } = await data;
  return <GithubRepos repos={repos} error={error} profileUrl={profileUrl} />;
}

/** Featured repositories appear beside projects, unless a project already links to them. */
export async function FeaturedRepos({ data, linked }: { data: ReturnType<typeof loadRepos>; linked: string[] }) {
  const { repos } = await data;
  const featured = repos.filter((r) => r.featured && !linked.includes(r.fullName));
  if (!featured.length) return null;
  const { RepoCard } = await import('./GithubRepos');
  return <div className="repo-grid" style={{ marginTop: 20 }}>{featured.map((r) => <RepoCard key={r.fullName} repo={r} />)}</div>;
}
