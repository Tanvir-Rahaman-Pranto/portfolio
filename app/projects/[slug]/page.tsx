import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProjectDetails } from '@/components/ProjectParts';
import { getProject } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return { title: 'Project not found' };
  return { title: project.title, description: project.summary, alternates: { canonical: `/projects/${project.slug}` } };
}

export default async function ProjectPage({ params }: Props) {
  const project = await getProject((await params).slug);
  if (!project) notFound();
  return (
    <main className="section-shell project-page">
      <p><Link href="/#projects">← All projects</Link></p>
      <span className="eyebrow"><span className="eyebrow-dot" />{project.category}</span>
      <h1>{project.title}</h1>
      <ProjectDetails project={project} />
    </main>
  );
}
