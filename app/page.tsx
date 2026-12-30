import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FeaturedRepos, GithubSection, loadRepos } from '@/components/GithubSection';
import Portfolio from '@/components/Portfolio';
import { getPortfolio, siteUrl } from '@/lib/content';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function Home() {
  const data = await getPortfolio();
  const { profile, socials, categories, education } = data;
  const repos = loadRepos(data.settings.githubUsername); // not awaited: GitHub never blocks the page
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.fullName,
    jobTitle: profile.title,
    description: profile.shortIntro,
    url: siteUrl(),
    email: `mailto:${profile.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
    affiliation: education.map((e) => ({ '@type': 'CollegeOrUniversity', name: e.institution })),
    sameAs: [profile.githubUrl, profile.linkedinUrl, ...socials.map((s) => s.url)].filter(Boolean),
    knowsAbout: [...profile.careerInterests, ...categories.flatMap((c) => c.skills.map((s) => s.name))],
  };
  // Never hand the client the private storage reference; it only needs to know a resume exists.
  const clientData = { ...data, settings: { ...data.settings, resumeUrl: data.settings.resumeUrl ? '/resume' : null } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Portfolio
        data={clientData}
        github={<Suspense fallback={<div className="skeleton" role="status" aria-label="Loading repositories" />}><GithubSection data={repos} profileUrl={profile.githubUrl || `https://github.com/${data.settings.githubUsername}`} /></Suspense>}
        featuredRepos={<Suspense><FeaturedRepos data={repos} linked={data.projects.flatMap((p) => (p.repoFullName ? [p.repoFullName] : []))} /></Suspense>}
      />
    </>
  );
}
