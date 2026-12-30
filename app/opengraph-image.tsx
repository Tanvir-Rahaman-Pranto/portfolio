import { ImageResponse } from 'next/og';
import { getProfile } from '@/lib/content';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const dynamic = 'force-dynamic';

export default async function Image() {
  const profile = await getProfile();
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 90, background: '#070b14', color: '#edf4ff' }}>
        <div style={{ fontSize: 68, fontWeight: 700 }}>{profile.fullName}</div>
        <div style={{ fontSize: 36, color: '#34d9e9', marginTop: 20 }}>{profile.title}</div>
        <div style={{ fontSize: 26, color: '#8b9ab2', marginTop: 40 }}>{profile.location}</div>
      </div>
    ),
    size,
  );
}
