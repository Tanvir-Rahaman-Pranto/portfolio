import { db } from '@/lib/db';
import { readUpload } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [settings, profile] = await Promise.all([db.siteSettings.findUnique({ where: { id: 1 } }), db.profile.findUnique({ where: { id: 1 } })]);
  const body = settings?.resumeUrl ? await readUpload(settings.resumeUrl) : null;
  if (!body) return new Response('No resume has been uploaded yet.', { status: 404 });
  const name = (profile?.fullName || 'Resume').replace(/[^A-Za-z0-9]+/g, '-');
  return new Response(new Uint8Array(body), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${name}-Resume.pdf"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
