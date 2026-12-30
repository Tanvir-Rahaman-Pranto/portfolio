import Image from 'next/image';
import { ExternalLink, Gamepad2, Globe, Search, Code2 } from 'lucide-react';
import { FaGithub } from 'react-icons/fa6';
import type { PublicProject } from '@/lib/content';

const accents = ['cyan', 'violet', 'green', 'orange'];
export const statusLabel = { COMPLETED: 'Completed', IN_PROGRESS: 'In progress', PLANNED: 'Planned', ARCHIVED: 'Archived' } as const;

export const repoUrl = (p: PublicProject) => p.githubUrl || (p.repoFullName ? `https://github.com/${p.repoFullName}` : null);

export function ProjectGraphic({ project, index }: { project: PublicProject; index: number }) {
  const text = `${project.category} ${project.title}`.toLowerCase();
  const Icon = /game|ai lab/.test(text) ? Gamepad2 : /lost|search/.test(text) ? Search : /web/.test(text) ? Globe : Code2;
  return (
    <div className={`project-graphic accent-${accents[index % accents.length]}`}>
      {project.imageUrl ? <Image src={project.imageUrl} alt={`${project.title} thumbnail`} fill unoptimized /> : (
        <>
          <div className="project-grid-bg" /><span className="graphic-orbit orbit-one" /><span className="graphic-orbit orbit-two" />
          <div className="graphic-core"><Icon /><span>{project.technologies[0]}</span></div>
          <code>{`{ ${String(index + 1).padStart(2, '0')} / ${project.slug} }`}</code>
        </>
      )}
    </div>
  );
}

export function ProjectDetails({ project }: { project: PublicProject }) {
  const source = repoUrl(project);
  return (
    <>
      <p className="dialog-summary">{project.summary}</p>
      <p><span className="badge">{statusLabel[project.status]}</span> {project.teamType && <span className="badge">{project.teamType}</span>}</p>
      {project.features.length > 0 && <ul className="dialog-features">{project.features.map((f) => <li key={f}>{f}</li>)}</ul>}
      {project.caseStudy && <div className="prose">{project.caseStudy.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</div>}
      {project.images.length > 0 && (
        <div className="shot-grid">{project.images.map((image) => (
          <a key={image.id} href={image.url} target="_blank" rel="noreferrer">
            <Image src={image.url} alt={image.alt || `${project.title} screenshot`} width={800} height={500} unoptimized />
          </a>
        ))}</div>
      )}
      <div className="dialog-tech">{project.technologies.map((t) => <span key={t}>{t}</span>)}</div>
      {(source || project.liveUrl) && (
        <div className="dialog-actions">
          {source && <a className="button button-primary" href={source} target="_blank" rel="noreferrer"><FaGithub size={17} /> View source</a>}
          {project.liveUrl && <a className="button button-secondary" href={project.liveUrl} target="_blank" rel="noreferrer">Live demo <ExternalLink size={16} /></a>}
        </div>
      )}
    </>
  );
}
