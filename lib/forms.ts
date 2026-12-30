import 'server-only';
import { z } from 'zod';
import type { Field } from './resources';
import { UploadError, deleteUpload, saveUpload } from './storage';

const httpUrl = z.url({ protocol: /^https?$/, error: 'Enter a full http(s) address.' });

/** Turns submitted FormData into validated database values according to the field list. */
export function parseForm(fields: Field[], form: FormData) {
  const data: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  for (const field of fields) {
    if (field.type === 'image') continue;
    const raw = String(form.get(field.name) ?? '').replace(/\r\n/g, '\n').trim();
    const max = field.max ?? (field.type === 'list' ? 5000 : 300);
    if (field.type === 'boolean') { data[field.name] = form.get(field.name) === 'on'; continue; }
    if (field.required && !raw) { errors[field.name] = `${field.label} is required.`; continue; }
    if (raw.length > max) { errors[field.name] = `Keep this under ${max} characters.`; continue; }
    if (field.type === 'list') { data[field.name] = raw.split('\n').map((line) => line.trim()).filter(Boolean); continue; }
    if (field.type === 'date') {
      if (raw && !/^\d{4}-\d{2}-\d{2}$/.test(raw)) errors[field.name] = 'Enter a valid date.';
      else data[field.name] = raw ? new Date(`${raw}T00:00:00Z`) : null;
      continue;
    }
    if (field.type === 'url') {
      if (raw && !httpUrl.safeParse(raw).success) errors[field.name] = 'Enter a full http(s) address.';
      else data[field.name] = raw;
      continue;
    }
    if (field.type === 'email' && !z.email().safeParse(raw).success) { errors[field.name] = 'Enter a valid email address.'; continue; }
    if (field.options && raw && !field.options.some((option) => option.value === raw)) { errors[field.name] = 'Choose a listed option.'; continue; }
    data[field.name] = raw;
  }
  return { data, errors };
}

/** Saves new images; returns the old URLs to delete once the database write has succeeded. */
export async function handleImages(fields: Field[], form: FormData, existing: Record<string, unknown> | null) {
  const data: Record<string, string | null> = {};
  const created: string[] = [];
  const replaced: string[] = [];
  try {
    for (const field of fields.filter((f) => f.type === 'image')) {
      const file = form.get(field.name);
      const previous = (existing?.[field.name] as string | null) ?? null;
      if (file instanceof File && file.size > 0) {
        const url = await saveUpload(file, field.name === 'faviconUrl' ? 'favicon' : 'image');
        data[field.name] = url; created.push(url);
        if (previous) replaced.push(previous);
      } else if (form.get(`${field.name}__remove`) === 'on') {
        data[field.name] = null;
        if (previous) replaced.push(previous);
      }
    }
  } catch (error) {
    await Promise.all(created.map(deleteUpload));
    throw error instanceof UploadError ? error : new UploadError('The upload failed.');
  }
  return { data, created, replaced };
}
