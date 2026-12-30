'use client';

import { useState } from 'react';
import { ExternalLink, GitFork, Star } from 'lucide-react';
import { FaGithub } from 'react-icons/fa6';
import type { Repo } from '@/lib/github';

export type PublicRepo = Repo & { featured: boolean };

const date = (value: string) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function RepoCard({ repo }: { repo: PublicRepo }) {
  return (
    <article className="info-card">
      <h3><a href={repo.url} target="_blank" rel="noreferrer">{repo.name}</a></h3>
      <div className="repo-topics">
        {repo.featured && <span className="badge-featured">Featured</span>}
        {repo.fork && <span>Fork</span>}{repo.archived && <span>Archived</span>}
        {repo.topics.map((t) => <span key={t}>{t}</span>)}
      </div>
      {repo.description && <p>{repo.description}</p>}
      <div className="repo-meta">
        {repo.language && <span>{repo.language}</span>}
        <span aria-label={`${repo.stars} stars`}><Star size={12} />{repo.stars}</span>
        <span aria-label={`${repo.forks} forks`}><GitFork size={12} />{repo.forks}</span>
        <span>Updated {date(repo.updatedAt)}</span>
      </div>
    </article>
  );
}

export function GithubRepos({ repos, profileUrl, error }: { repos: PublicRepo[]; profileUrl: string; error: string | null }) {
  const [language, setLanguage] = useState('');
  const [sort, setSort] = useState<'updated' | 'stars'>('updated');
  const [limit, setLimit] = useState(9);
  const languages = [...new Set(repos.map((r) => r.language).filter(Boolean))].sort();
  const shown = repos
    .filter((r) => !language || r.language === language)
    .sort((a, b) => (sort === 'stars' ? b.stars - a.stars : 0) || b.updatedAt.localeCompare(a.updatedAt));
  return (
    <>
      <div className="repo-controls">
        {repos.length > 0 && (
          <>
            <select aria-label="Filter by language" value={language} onChange={(e) => { setLanguage(e.target.value); setLimit(9); }}>
              <option value="">All languages</option>
              {languages.map((l) => <option key={l}>{l}</option>)}
            </select>
            <select aria-label="Sort repositories" value={sort} onChange={(e) => setSort(e.target.value as 'updated' | 'stars')}>
              <option value="updated">Recently updated</option>
              <option value="stars">Most starred</option>
            </select>
          </>
        )}
        <a className="button button-secondary" href={profileUrl} target="_blank" rel="noreferrer"><FaGithub size={15} /> Profile and contributions <ExternalLink size={13} /></a>
      </div>
      {!repos.length ? (
        <p className="info-card" role="status">{error ? 'GitHub is unavailable right now. You can browse the repositories directly on the profile.' : 'No public repositories to show yet.'}</p>
      ) : (
        <div className="repo-grid">{shown.slice(0, limit).map((repo) => <RepoCard key={repo.fullName} repo={repo} />)}</div>
      )}
      {shown.length > limit && <p><button type="button" className="button button-secondary" onClick={() => setLimit(limit + 9)}>Show more</button></p>}
    </>
  );
}
