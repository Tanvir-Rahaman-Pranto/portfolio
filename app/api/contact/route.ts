import { z } from 'zod';
import { db } from '@/lib/db';
import { clientIp, rateLimit } from '@/lib/rate-limit';

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().max(200).pipe(z.email()),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(4000),
  company: z.string().max(200).optional(), // honeypot
});

const reply = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return reply('Request rejected.', 403);
  if (Number(request.headers.get('content-length') ?? 0) > 20_000) return reply('Message is too long.', 413);

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply('Please complete every field with valid information.', 400);
  const { company, ...data } = parsed.data;
  if (company) return Response.json({ ok: true });

  try {
    const allowed = (await rateLimit(`contact:${await clientIp()}`, 3, 600)) && (await rateLimit('contact:all', 60, 3600));
    if (!allowed) return reply('Too many messages. Please try again later.', 429);
    await db.contactMessage.create({ data });
    return Response.json({ ok: true });
  } catch (error) {
    console.error('Contact message failed', error);
    return reply('Your message could not be saved right now.', 500);
  }
}
