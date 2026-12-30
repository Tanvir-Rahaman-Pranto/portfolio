import { Shell } from '@/components/admin/Shell';
import { ToastProvider } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <ToastProvider><Shell email={admin.email}>{children}</Shell></ToastProvider>;
}
