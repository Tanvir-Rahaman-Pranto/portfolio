import 'server-only';
import { cache } from 'react';
import { db } from './db';
import { settings as defaultSettings } from '@/prisma/seed-data';

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export const getProfile = cache(() => db.profile.findUniqueOrThrow({ where: { id: 1 } }));
export const getSettings = cache(() => db.siteSettings.findUniqueOrThrow({ where: { id: 1 } }));

/** Metadata must not crash the error page when the database is unreachable. */
export async function getSettingsSafe() {
  try { return await getSettings(); }
  catch { return { ...defaultSettings, faviconUrl: null, accentColor: '#34d9e9' }; }
}

const ordered = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }];

export const getProjects = () => db.project.findMany({ where: { visible: true }, orderBy: ordered, include: { images: { orderBy: { sortOrder: 'asc' } } } });
export const getProject = cache((slug: string) => db.project.findFirst({ where: { slug, visible: true }, include: { images: { orderBy: { sortOrder: 'asc' } } } }));

export async function getPortfolio() {
  const [profile, settings, projects, categories, education, experience, certificates, socials] = await Promise.all([
    getProfile(), getSettings(), getProjects(),
    db.skillCategory.findMany({ orderBy: ordered, include: { skills: { orderBy: ordered } } }),
    db.education.findMany({ orderBy: ordered }),
    db.experience.findMany({ where: { visible: true }, orderBy: ordered }),
    db.certificate.findMany({ orderBy: ordered }),
    db.socialLink.findMany({ orderBy: ordered }),
  ]);
  return { profile, settings, projects, categories: categories.filter((c) => c.skills.length), education, experience, certificates, socials };
}
export type PortfolioData = Awaited<ReturnType<typeof getPortfolio>>;
export type PublicProject = PortfolioData['projects'][number];
