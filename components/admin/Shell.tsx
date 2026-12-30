'use client';

import Link, { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Award, Briefcase, ExternalLink, FileText, FolderGit2, GraduationCap, KeyRound, LayoutDashboard, Layers, Link2, LogOut, Mail, Menu, Settings, Tags, User, X } from 'lucide-react';
import { FaGithub } from 'react-icons/fa6';
import { logout } from '@/app/admin/actions';

const items = [
  ['', 'Overview', LayoutDashboard], ['profile', 'Profile', User], ['projects', 'Projects', FolderGit2], ['github', 'GitHub', FaGithub],
  ['skill-categories', 'Skill categories', Layers], ['skills', 'Skills', Tags], ['education', 'Education', GraduationCap],
  ['experience', 'Experience', Briefcase], ['certificates', 'Certificates', Award], ['social-links', 'Social links', Link2],
  ['messages', 'Messages', Mail], ['resume', 'Resume', FileText], ['settings', 'Settings', Settings], ['account', 'Account', KeyRound],
] as const;

// A route-level loading.tsx is deliberately avoided: in testing it could leave a form stuck on "Working…".
function Pending() {
  return useLinkStatus().pending ? <span className="nav-pending" role="status" aria-label="Loading" /> : null;
}

export function Shell({ email, children }: { email: string; children: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <div className="admin">
      <aside className={open ? 'open' : ''}>
        <Link href="/admin" className="admin-brand">Portfolio admin</Link>
        <nav aria-label="Admin">
          {items.map(([slug, label, Icon]) => {
            const href = slug ? `/admin/${slug}` : '/admin';
            const active = slug ? path === href || path.startsWith(`${href}/`) : path === '/admin';
            return <Link key={slug} href={href} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)}><Icon size={16} />{label}<Pending /></Link>;
          })}
        </nav>
      </aside>
      <div className="admin-body">
        <header>
          <button type="button" className="btn admin-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>{open ? <X size={18} /> : <Menu size={18} />}</button>
          <span className="admin-email">{email}</span>
          <a className="btn" href="/" target="_blank"><ExternalLink size={14} /> View site</a>
          <form action={logout}><button className="btn" type="submit"><LogOut size={14} /> Sign out</button></form>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
