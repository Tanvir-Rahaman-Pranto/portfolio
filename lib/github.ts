import 'server-only';
import type { Prisma } from '@prisma/client';
import { db } from './db';

export type Repo = {
  name: string; fullName: string; description: string; language: string;
  stars: number; forks: number; url: string; updatedAt: string; topics: string[];
  fork: boolean; archived: boolean;
};

export type GithubData = { username: string; repos: Repo[]; fetchedAt: Date | null; error: string | null };

const FRESH_MS = 60 * 60 * 1000;
const RETRY_MS = 5 * 60 * 1000;
export const GITHUB_USERNAME = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;

type ApiRepo = {
  name: string; full_name: string; description: string | null; language: string | null;
  stargazers_count: number; forks_count: number; html_url: string; pushed_at: string | null;
  updated_at: string; topics?: string[]; fork: boolean; archived: boolean; private: boolean;
};

async function fetchRepos(username: string): Promise<Repo[]> {
  const base = process.env.GITHUB_API_URL || 'https://api.github.com';
  const token = process.env.GITHUB_TOKEN;
  const all: ApiRepo[] = [];
  for (let page = 1; page <= 5; page++) {
    const response = await fetch(`${base}/users/${username}/repos?per_page=100&sort=pushed&page=${page}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'portfolio-site',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: 'no-store', // cached in the database instead
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      if ((response.status === 403 || response.status === 429) && response.headers.get('x-ratelimit-remaining') === '0') {
        const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
        throw new Error(`GitHub rate limit reached${reset ? `; resets at ${new Date(reset).toISOString()}` : ''}.`);
      }
      if (response.status === 404) throw new Error(`GitHub user "${username}" was not found.`);
      if (response.status === 401) throw new Error('GitHub rejected GITHUB_TOKEN.');
      throw new Error(`GitHub returned HTTP ${response.status}.`);
    }
    const batch = (await response.json()) as ApiRepo[];
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all.filter((repo) => !repo.private).map((repo) => ({
    name: repo.name,
    fullName: repo.full_name,
    description: repo.description ?? '',
    language: repo.language ?? '',
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    url: repo.html_url,
    updatedAt: repo.pushed_at ?? repo.updated_at,
    topics: repo.topics ?? [],
    fork: repo.fork,
    archived: repo.archived,
  }));
}

/** Returns cached repositories, refreshing hourly. On failure the last good copy is kept. */
export async function getGithub(username: string, force = false): Promise<GithubData> {
  if (!GITHUB_USERNAME.test(username)) return { username, repos: [], fetchedAt: null, error: 'No valid GitHub username is set.' };
  const cached = await db.githubCache.findUnique({ where: { username } });
  const stored = (cached?.repos ?? []) as unknown as Repo[];
  if (cached && !force) {
    const age = Date.now() - cached.attemptedAt.getTime();
    if (age < (cached.lastError ? RETRY_MS : FRESH_MS)) {
      return { username, repos: stored, fetchedAt: cached.fetchedAt, error: cached.lastError };
    }
  }
  const now = new Date();
  try {
    const repos = await fetchRepos(username);
    const data = { repos: repos as unknown as Prisma.InputJsonValue, fetchedAt: now, attemptedAt: now, lastError: null };
    await db.githubCache.upsert({ where: { username }, create: { username, ...data }, update: data });
    return { username, repos, fetchedAt: now, error: null };
  } catch (error) {
    const message = error instanceof Error && error.message.startsWith('GitHub') ? error.message : 'GitHub could not be reached.';
    await db.githubCache.upsert({
      where: { username },
      create: { username, repos: [], attemptedAt: now, lastError: message },
      update: { attemptedAt: now, lastError: message },
    });
    return { username, repos: stored, fetchedAt: cached?.fetchedAt ?? null, error: message };
  }
}
