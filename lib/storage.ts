import 'server-only';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { del, put } from '@vercel/blob';
import sharp from 'sharp';

export type UploadKind = 'image' | 'favicon' | 'pdf';

// Serverless hosts cap request bodies at roughly 4.5–6 MB.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const LOCAL_DIR = path.join(process.cwd(), '.uploads');
export const SAFE_NAME = /^[0-9a-f-]{36}\.(webp|png|pdf)$/;

export class UploadError extends Error {}

function supabase() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'portfolio';
  // New sb_secret_ keys are not JWTs and go on `apikey` only; legacy service_role keys need both.
  const headers: Record<string, string> = key.startsWith('sb_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
  return { url, bucket, headers };
}

// The library authenticates itself: a read-write token, or Vercel's OIDC token plus the store id.
const usesBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const isBlobUrl = (url: string) => URL.canParse(url) && new URL(url).hostname.endsWith('.public.blob.vercel-storage.com');

/** Validates by content (never by the client's filename or MIME type) and re-encodes images. */
async function process_(file: File, kind: UploadKind) {
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError('File is larger than 4 MB.');
  const input = Buffer.from(await file.arrayBuffer());
  if (kind === 'pdf') {
    if (input.subarray(0, 5).toString() !== '%PDF-') throw new UploadError('Please choose a PDF file.');
    return { body: input, ext: 'pdf', type: 'application/pdf' };
  }
  try {
    const image = sharp(input, { limitInputPixels: 40_000_000 });
    const { format } = await image.metadata();
    if (!['jpeg', 'png', 'webp'].includes(format ?? '')) throw new Error('format');
    if (kind === 'favicon') {
      const body = await image.resize(256, 256, { fit: 'cover' }).png().toBuffer();
      return { body, ext: 'png', type: 'image/png' };
    }
    const body = await image.rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    return { body, ext: 'webp', type: 'image/webp' };
  } catch {
    throw new UploadError('Please choose a valid JPG, PNG or WebP image.');
  }
}

export async function saveUpload(file: File, kind: UploadKind): Promise<string> {
  const { body, ext, type } = await process_(file, kind);
  const name = `${randomUUID()}.${ext}`;
  const remote = supabase();
  if (remote) {
    const response = await fetch(`${remote.url}/storage/v1/object/${remote.bucket}/${name}`, {
      method: 'POST',
      headers: { ...remote.headers, 'Content-Type': type, 'Cache-Control': '31536000' },
      body: new Uint8Array(body),
    });
    if (!response.ok) {
      console.error('Storage upload failed', response.status, await response.text());
      throw new UploadError('File storage rejected the upload. Check the Supabase bucket and key.');
    }
    return `${remote.url}/storage/v1/object/public/${remote.bucket}/${name}`;
  }
  if (usesBlob()) {
    try {
      const blob = await put(name, body, { access: 'public', contentType: type, addRandomSuffix: false });
      return blob.url;
    } catch (error) {
      console.error('Blob upload failed', error);
      throw new UploadError('File storage rejected the upload. Check that the Vercel Blob store is public and connected.');
    }
  }
  if (process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    throw new UploadError('File storage is not configured. Connect Vercel Blob or set the Supabase variables.');
  }
  await mkdir(LOCAL_DIR, { recursive: true });
  await writeFile(path.join(LOCAL_DIR, name), body);
  return `/files/${name}`;
}

export async function deleteUpload(url: string | null | undefined) {
  if (!url) return;
  const name = url.split('/').pop() ?? '';
  if (!SAFE_NAME.test(name)) return;
  try {
    const remote = supabase();
    if (url.startsWith('/files/')) await unlink(path.join(LOCAL_DIR, name));
    else if (isBlobUrl(url)) await del(url);
    else if (remote && url.startsWith(`${remote.url}/storage/`)) {
      await fetch(`${remote.url}/storage/v1/object/${remote.bucket}/${name}`, { method: 'DELETE', headers: remote.headers });
    }
  } catch (error) {
    console.error('Could not delete stored file', name, error);
  }
}

export async function readUpload(url: string): Promise<Buffer | null> {
  try {
    if (url.startsWith('/files/')) {
      const name = url.slice(7);
      return SAFE_NAME.test(name) ? await readFile(path.join(LOCAL_DIR, name)) : null;
    }
    const response = await fetch(url, { cache: 'no-store' });
    return response.ok ? Buffer.from(await response.arrayBuffer()) : null;
  } catch {
    return null;
  }
}
