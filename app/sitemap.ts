import type { MetadataRoute } from 'next';
import { getProjects, siteUrl } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return [
    { url: siteUrl(), changeFrequency: 'monthly', priority: 1 },
    ...projects.map((p) => ({ url: `${siteUrl()}/projects/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 })),
  ];
}
