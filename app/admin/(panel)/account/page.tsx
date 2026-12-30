import { PasswordForm } from '@/components/admin/Panels';
import { requireAdmin } from '@/lib/auth';

export default async function AccountPage() {
  const admin = await requireAdmin();
  return <><h1>Account</h1><p className="muted">Signed in as {admin.email}</p><PasswordForm /></>;
}
