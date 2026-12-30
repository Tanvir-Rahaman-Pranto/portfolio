import type { Metadata, Viewport } from 'next';
import './globals.css';
import { getSettingsSafe, siteUrl } from '@/lib/content';

export const dynamic = 'force-dynamic'; // admin edits show up on the next request

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettingsSafe();
  const author = 'fullName' in settings ? String(settings.fullName) : settings.siteTitle.split('|')[0].trim();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: settings.siteTitle, template: `%s | ${author}` },
    description: settings.metaDescription,
    keywords: settings.keywords,
    authors: [{ name: author }],
    icons: { icon: settings.faviconUrl || '/icon.svg' },
    openGraph: { title: settings.siteTitle, description: settings.metaDescription, type: 'website', locale: 'en_US', siteName: author },
    twitter: { card: 'summary_large_image', title: settings.siteTitle, description: settings.metaDescription },
  };
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#070b14' };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { accentColor } = await getSettingsSafe();
  const accent = /^#[0-9a-fA-F]{6}$/.test(accentColor) ? accentColor : '#34d9e9';
  return (
    <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth" style={{ '--cyan': accent } as React.CSSProperties}>
      <body>{children}</body>
    </html>
  );
}
