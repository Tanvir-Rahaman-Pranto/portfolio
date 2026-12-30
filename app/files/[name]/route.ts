import { SAFE_NAME, readUpload } from '@/lib/storage';

const types = { webp: 'image/webp', png: 'image/png', pdf: 'application/pdf' } as const;

/** Serves uploads from the local storage driver (development / single server). */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const body = SAFE_NAME.test(name) ? await readUpload(`/files/${name}`) : null;
  if (!body) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(body), {
    headers: {
      'Content-Type': types[name.split('.').pop() as keyof typeof types],
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
