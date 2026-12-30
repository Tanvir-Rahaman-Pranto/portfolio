import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/Panels';
import { getAdmin } from '@/lib/auth';

export default async function LoginPage() {
  if (await getAdmin()) redirect('/admin');
  return <main className="login"><LoginForm /></main>;
}
