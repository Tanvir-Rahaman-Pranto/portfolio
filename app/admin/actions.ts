'use server';

import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createSession, destroySession, logActivity, requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { handleImages, parseForm } from '@/lib/forms';
import { getGithub } from '@/lib/github';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { profileFields, resources, settingsFields, type Field } from '@/lib/resources';
import { UploadError, deleteUpload, saveUpload } from '@/lib/storage';

export type Result = { ok: boolean; message: string; errors?: Record<string, string> } | null;

// Server Actions are POST-only and Next.js rejects cross-origin calls (CSRF protection).

const done = (message: string): Result => ({ ok: true, message });
const fail = (message: string, errors?: Record<string, string>): Result => ({ ok: false, message, errors });
const refresh = () => revalidatePath('/', 'layout');
const code = (error: unknown) => (error as { code?: string })?.code;

// Never used to sign in: it only makes unknown emails take as long as wrong passwords.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

export async function login(_previous: Result, form: FormData): Promise<Result> {
  const email = String(form.get('email') ?? '').trim().toLowerCase().slice(0, 200);
  const password = String(form.get('password') ?? '').slice(0, 200);
  const ip = await clientIp();
  const allowed = (await rateLimit(`login:${ip}:${email}`, 5, 900)) && (await rateLimit(`login:ip:${ip}`, 20, 900)) && (await rateLimit(`login:email:${email}`, 30, 900));
  if (!allowed) return fail('Too many attempts. Please wait 15 minutes and try again.');
  const admin = await db.adminUser.findUnique({ where: { email } });
  const valid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !valid) return fail('Incorrect email or password.');
  await createSession(admin.id);
  await logActivity(admin.id, 'signed in', 'session');
  redirect('/admin');
}

export async function logout() {
  await requireAdmin();
  await destroySession();
  redirect('/admin/login');
}

export async function changePassword(_previous: Result, form: FormData): Promise<Result> {
  const admin = await requireAdmin();
  const current = String(form.get('current') ?? '');
  const next = String(form.get('next') ?? '');
  if (!(await rateLimit(`password:${admin.id}`, 5, 900))) return fail('Too many attempts. Try again later.');
  const user = await db.adminUser.findUniqueOrThrow({ where: { id: admin.id } });
  if (!(await bcrypt.compare(current, user.passwordHash))) return fail('Your current password is incorrect.');
  if (next.length < 12 || Buffer.byteLength(next) > 72) return fail('The new password must be 12–72 characters.');
  await db.adminUser.update({ where: { id: admin.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  await db.session.deleteMany({ where: { adminId: admin.id } });
  await createSession(admin.id);
  await logActivity(admin.id, 'changed', 'password');
  return done('Password changed. Other sessions were signed out.');
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const table = (model: string) => (db as any)[model];

const slugify = (value: string) => value.toLowerCase().normalize('NFKD').replace(/\*/g, ' star ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'project';

export async function saveRecord(key: string, id: string, _previous: Result, form: FormData): Promise<Result> {
  const admin = await requireAdmin();
  const resource = Object.hasOwn(resources, key) ? resources[key] : null;
  if (!resource) return fail('Unknown content type.');
  const existing = id === 'new' ? null : await table(resource.model).findUnique({ where: { id } });
  if (id !== 'new' && !existing) return fail('That item no longer exists.');

  const { data, errors } = parseForm(resource.fields, form);
  if (Object.keys(errors).length) return fail('Please fix the highlighted fields.', errors);
  if (resource.model === 'project') {
    data.slug = slugify(String(data.slug || data.title));
    for (const name of ['githubUrl', 'liveUrl', 'repoFullName']) data[name] = data[name] || null;
  }
  if (resource.model === 'certificate') data.credentialUrl = data.credentialUrl || null;
  if (resource.model === 'skill') data.icon = data.icon || null;

  let images;
  try { images = await handleImages(resource.fields, form, existing); }
  catch (error) { return fail((error as UploadError).message); }

  let savedId = id;
  try {
    if (existing) {
      await table(resource.model).update({ where: { id }, data: { ...data, ...images.data } });
    } else {
      const where = resource.groupBy ? { [resource.groupBy]: data[resource.groupBy] } : {};
      const last = await table(resource.model).findFirst({ where, orderBy: { sortOrder: 'desc' } });
      const created = await table(resource.model).create({ data: { ...data, ...images.data, sortOrder: (last?.sortOrder ?? -1) + 1 } });
      savedId = created.id;
    }
  } catch (error) {
    await Promise.all(images.created.map(deleteUpload));
    if (code(error) === 'P2002') return fail('An item with that name or slug already exists.');
    if (code(error) === 'P2003') return fail('The selected category no longer exists.');
    console.error(error);
    return fail('Could not save. Please try again.');
  }
  await Promise.all(images.replaced.map(deleteUpload));
  await logActivity(admin.id, existing ? 'updated' : 'created', resource.singular, String(data[resource.titleField] ?? ''));
  refresh();
  if (!existing) redirect(`/admin/${key}/${savedId}?created=1`);
  return done('Saved. The public site is up to date.');
}

export async function deleteRecord(key: string, id: string, backToList = false): Promise<Result> {
  const admin = await requireAdmin();
  const resource = Object.hasOwn(resources, key) ? resources[key] : null;
  if (!resource) return fail('Unknown content type.');
  const record = await table(resource.model).findUnique({ where: { id }, ...(resource.model === 'project' ? { include: { images: true } } : {}) });
  if (!record) return fail('That item no longer exists.');
  await table(resource.model).delete({ where: { id } });
  await Promise.all([record.imageUrl, ...(record.images ?? []).map((image: any) => image.url)].map(deleteUpload));
  await logActivity(admin.id, 'deleted', resource.singular, String(record[resource.titleField] ?? ''));
  refresh();
  if (backToList) redirect(`/admin/${key}`);
  return done('Deleted.');
}

async function swapOrder(model: string, id: string, direction: 'up' | 'down', groupBy?: string) {
  const record = await table(model).findUnique({ where: { id } });
  if (!record) return;
  const items = await table(model).findMany({
    where: groupBy ? { [groupBy]: record[groupBy] } : {},
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  const from = items.findIndex((item: any) => item.id === id);
  const to = direction === 'up' ? from - 1 : from + 1;
  if (to < 0 || to >= items.length) return;
  [items[from], items[to]] = [items[to], items[from]];
  await db.$transaction(items.map((item: any, sortOrder: number) => table(model).update({ where: { id: item.id }, data: { sortOrder } })));
}

export async function moveRecord(key: string, id: string, direction: 'up' | 'down'): Promise<Result> {
  await requireAdmin();
  const resource = Object.hasOwn(resources, key) ? resources[key] : null;
  if (!resource) return fail('Unknown content type.');
  await swapOrder(resource.model, id, direction, resource.groupBy);
  refresh();
  return done('Order updated.');
}

export async function addScreenshot(projectId: string, _previous: Result, form: FormData): Promise<Result> {
  const admin = await requireAdmin();
  const file = form.get('file');
  if (!(file instanceof File) || !file.size) return fail('Choose an image first.');
  const project = await db.project.findUnique({ where: { id: projectId }, include: { images: true } });
  if (!project) return fail('Project not found.');
  if (project.images.length >= 12) return fail('A project can have up to 12 screenshots.');
  let url: string;
  try { url = await saveUpload(file, 'image'); }
  catch (error) { return fail((error as UploadError).message); }
  const sortOrder = Math.max(-1, ...project.images.map((image) => image.sortOrder)) + 1;
  await db.projectImage.create({ data: { projectId, url, alt: String(form.get('alt') ?? '').trim().slice(0, 200), sortOrder } });
  await logActivity(admin.id, 'added screenshot to', 'project', project.title);
  refresh();
  return done('Screenshot added.');
}

export async function deleteScreenshot(id: string): Promise<Result> {
  await requireAdmin();
  const image = await db.projectImage.delete({ where: { id } }).catch(() => null);
  if (!image) return fail('Screenshot not found.');
  await deleteUpload(image.url);
  refresh();
  return done('Screenshot deleted.');
}

export async function moveScreenshot(id: string, direction: 'up' | 'down'): Promise<Result> {
  await requireAdmin();
  await swapOrder('projectImage', id, direction, 'projectId');
  refresh();
  return done('Order updated.');
}

async function saveSingleton(model: 'profile' | 'siteSettings', fields: Field[], form: FormData, label: string): Promise<Result> {
  const admin = await requireAdmin();
  const existing = await table(model).findUnique({ where: { id: 1 } });
  if (!existing) return fail('Run the database seed first (npm run db:seed).');
  const { data, errors } = parseForm(fields, form);
  if (model === 'siteSettings') {
    if (data.accentColor && !/^#[0-9a-fA-F]{6}$/.test(String(data.accentColor))) errors.accentColor = 'Use a six-digit hex color.';
    if (data.githubUsername && !z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/).safeParse(data.githubUsername).success) errors.githubUsername = 'Enter only the username.';
  }
  if (Object.keys(errors).length) return fail('Please fix the highlighted fields.', errors);
  let images;
  try { images = await handleImages(fields, form, existing); }
  catch (error) { return fail((error as UploadError).message); }
  await table(model).update({ where: { id: 1 }, data: { ...data, ...images.data } });
  await Promise.all(images.replaced.map(deleteUpload));
  await logActivity(admin.id, 'updated', label);
  refresh();
  return done('Saved. The public site is up to date.');
}

export async function saveProfile(_previous: Result, form: FormData) { return saveSingleton('profile', profileFields, form, 'profile'); }
export async function saveSettings(_previous: Result, form: FormData) { return saveSingleton('siteSettings', settingsFields, form, 'settings'); }

export async function uploadResume(_previous: Result, form: FormData): Promise<Result> {
  const admin = await requireAdmin();
  const file = form.get('file');
  if (!(file instanceof File) || !file.size) return fail('Choose a PDF first.');
  const settings = await db.siteSettings.findUnique({ where: { id: 1 } });
  if (!settings) return fail('Run the database seed first.');
  let url: string;
  try { url = await saveUpload(file, 'pdf'); }
  catch (error) { return fail((error as UploadError).message); }
  await db.siteSettings.update({ where: { id: 1 }, data: { resumeUrl: url, resumeName: file.name.slice(0, 150), resumeUpdatedAt: new Date() } });
  await deleteUpload(settings.resumeUrl);
  await logActivity(admin.id, 'uploaded', 'resume');
  refresh();
  return done('Resume updated. The download button now serves this file.');
}

export async function removeResume(): Promise<Result> {
  const admin = await requireAdmin();
  const settings = await db.siteSettings.findUnique({ where: { id: 1 } });
  await db.siteSettings.update({ where: { id: 1 }, data: { resumeUrl: null, resumeName: null, resumeUpdatedAt: null } });
  await deleteUpload(settings?.resumeUrl);
  await logActivity(admin.id, 'removed', 'resume');
  refresh();
  return done('Resume removed. The download button is now hidden.');
}

export async function syncGithub(): Promise<Result> {
  const admin = await requireAdmin();
  if (!(await rateLimit('github:sync', 10, 600))) return fail('Please wait a few minutes before syncing again.');
  const settings = await db.siteSettings.findUniqueOrThrow({ where: { id: 1 } });
  const result = await getGithub(settings.githubUsername, true);
  await logActivity(admin.id, 'synced', 'GitHub', result.error ?? `${result.repos.length} repositories`);
  refresh();
  return result.error ? fail(result.error) : done(`Synced ${result.repos.length} public repositories.`);
}

export async function setRepoFlag(fullName: string, flag: 'featured' | 'hidden', value: boolean): Promise<Result> {
  await requireAdmin();
  if (!/^[\w.-]+\/[\w.-]+$/.test(fullName) || !['featured', 'hidden'].includes(flag)) return fail('Invalid request.');
  await db.githubRepoSetting.upsert({ where: { fullName }, create: { fullName, [flag]: !!value }, update: { [flag]: !!value } });
  refresh();
  return done('Saved.');
}

export async function setMessageRead(id: string, read: boolean): Promise<Result> {
  await requireAdmin();
  await db.contactMessage.updateMany({ where: { id }, data: { read: !!read } });
  refresh();
  return done(read ? 'Marked as read.' : 'Marked as unread.');
}

export async function deleteMessage(id: string): Promise<Result> {
  const admin = await requireAdmin();
  await db.contactMessage.deleteMany({ where: { id } });
  await logActivity(admin.id, 'deleted', 'message');
  refresh();
  return done('Message deleted.');
}
