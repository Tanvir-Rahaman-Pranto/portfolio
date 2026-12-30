'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { addScreenshot, changePassword, deleteMessage, deleteRecord, deleteScreenshot, login, moveScreenshot, removeResume, setMessageRead, setRepoFlag, syncGithub, uploadResume } from '@/app/admin/actions';
import { ActionButton, ActionForm, ToastProvider, useToast } from './ui';

export function LoginForm() {
  return (
    <ToastProvider>
      <ActionForm action={login} submit="Sign in" className="panel login-card">
        <h1>Admin sign in</h1>
        <label className="field">Email<input name="email" type="email" autoComplete="username" required /></label>
        <label className="field">Password<input name="password" type="password" autoComplete="current-password" required /></label>
      </ActionForm>
    </ToastProvider>
  );
}

export function PasswordForm() {
  return (
    <ActionForm action={changePassword} submit="Change password" className="panel admin-form" resetOnSuccess>
      <label className="field">Current password<input name="current" type="password" autoComplete="current-password" required /></label>
      <label className="field">New password (12+ characters)<input name="next" type="password" autoComplete="new-password" minLength={12} required /></label>
    </ActionForm>
  );
}

export function CreatedToast() {
  const toast = useToast();
  const router = useRouter();
  const shown = useRef(false);
  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    toast(true, 'Created. The public site is up to date.');
    router.replace(window.location.pathname);
  }, [toast, router]);
  return null;
}

export function DeleteProject({ resource, id, title }: { resource: string; id: string; title: string }) {
  return (
    <ActionButton className="btn btn-danger" confirm={`Delete “${title}”? This cannot be undone.`} action={() => deleteRecord(resource, id, true)}>
      <Trash2 size={14} /> Delete
    </ActionButton>
  );
}

export function Screenshots({ projectId, images }: { projectId: string; images: { id: string; url: string; alt: string }[] }) {
  return (
    <section className="panel">
      <h2>Screenshots</h2>
      <div className="shots">
        {images.map((image, index) => (
          <figure key={image.id}>
            <Image src={image.url} alt={image.alt || 'Project screenshot'} width={240} height={150} unoptimized />
            <figcaption>
              <span>{image.alt || 'No description'}</span>
              <ActionButton label="Move earlier" disabled={index === 0} action={() => moveScreenshot(image.id, 'up')}><ArrowUp size={13} /></ActionButton>
              <ActionButton label="Move later" disabled={index === images.length - 1} action={() => moveScreenshot(image.id, 'down')}><ArrowDown size={13} /></ActionButton>
              <ActionButton label="Delete screenshot" className="btn btn-danger" confirm="Delete this screenshot?" action={() => deleteScreenshot(image.id)}><Trash2 size={13} /></ActionButton>
            </figcaption>
          </figure>
        ))}
        {!images.length && <p className="empty">No screenshots yet.</p>}
      </div>
      <ActionForm action={addScreenshot.bind(null, projectId)} submit="Add screenshot" className="admin-form" resetOnSuccess>
        <label className="field">Image (max 4 MB)<input name="file" type="file" accept="image/png,image/jpeg,image/webp" required /></label>
        <label className="field">Description (for accessibility)<input name="alt" type="text" maxLength={200} /></label>
      </ActionForm>
    </section>
  );
}

export function ResumePanel({ current }: { current: { name: string; updated: string } | null }) {
  return (
    <>
      <div className="panel">
        {current ? (
          <div className="toolbar">
            <p>Active file: <strong>{current.name}</strong> · uploaded {current.updated}</p>
            <a className="btn" href="/resume">Download</a>
            <ActionButton className="btn btn-danger" confirm="Remove the active resume?" action={removeResume}>Remove</ActionButton>
          </div>
        ) : <p className="empty">No resume uploaded. The public download button stays hidden until you add one.</p>}
      </div>
      <ActionForm action={uploadResume} submit="Upload resume" className="panel admin-form" resetOnSuccess>
        <label className="field">PDF file (max 4 MB)<input name="file" type="file" accept="application/pdf" required /></label>
      </ActionForm>
    </>
  );
}

export type RepoRow = { fullName: string; name: string; language: string; stars: number; featured: boolean; hidden: boolean; projectId: string | null };

export function GithubPanel({ rows }: { rows: RepoRow[] }) {
  const [query, setQuery] = useState('');
  const shown = rows.filter((r) => `${r.name} ${r.language}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="panel">
      <div className="toolbar">
        <input type="search" placeholder="Search repositories…" aria-label="Search repositories" value={query} onChange={(e) => setQuery(e.target.value)} />
        <ActionButton className="button button-primary" action={syncGithub}>Sync now</ActionButton>
      </div>
      {!shown.length ? <p className="empty">{rows.length ? 'Nothing matches.' : 'No repositories cached yet. Press “Sync now”.'}</p> : (
        <div className="table-scroll"><table>
          <thead><tr><th>Repository</th><th>Language</th><th>Stars</th><th>Featured</th><th>Hidden</th><th>Linked project</th></tr></thead>
          <tbody>{shown.map((repo) => (
            <tr key={repo.fullName}>
              <td>{repo.name}</td><td>{repo.language || '—'}</td><td>{repo.stars}</td>
              {(['featured', 'hidden'] as const).map((flag) => (
                <td key={flag}><ActionButton className={`btn ${repo[flag] ? 'btn-on' : ''}`} label={`${repo[flag] ? 'Unset' : 'Set'} ${flag} for ${repo.name}`} action={() => setRepoFlag(repo.fullName, flag, !repo[flag])}>{repo[flag] ? 'Yes' : 'No'}</ActionButton></td>
              ))}
              <td>{repo.projectId ? <Link href={`/admin/projects/${repo.projectId}`}>Edit</Link> : <span>—</span>}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </div>
  );
}

export type Message = { id: string; name: string; email: string; subject: string; message: string; read: boolean; date: string };

export function Messages({ items }: { items: Message[] }) {
  const [query, setQuery] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const shown = items.filter((m) => (!unreadOnly || !m.read) && `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <div className="toolbar">
        <input type="search" placeholder="Search messages…" aria-label="Search messages" value={query} onChange={(e) => setQuery(e.target.value)} />
        <label className="check"><input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} /> Unread only</label>
      </div>
      {!shown.length && <p className="panel empty">No messages.</p>}
      {shown.map((m) => (
        <article key={m.id} className={`panel message ${m.read ? '' : 'unread'}`}>
          <h2>{m.subject}</h2>
          <p className="muted">{m.name} · <a href={`mailto:${m.email}`}>{m.email}</a> · {m.date}</p>
          <p className="message-body">{m.message}</p>
          <div className="toolbar">
            <ActionButton action={() => setMessageRead(m.id, !m.read)}>{m.read ? 'Mark unread' : 'Mark read'}</ActionButton>
            <ActionButton className="btn btn-danger" confirm="Delete this message?" action={() => deleteMessage(m.id)}>Delete</ActionButton>
          </div>
        </article>
      ))}
    </>
  );
}
