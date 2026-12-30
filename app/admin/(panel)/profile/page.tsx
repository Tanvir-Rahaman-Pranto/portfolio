import { saveProfile } from '@/app/admin/actions';
import { RecordForm } from '@/components/admin/Fields';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { profileFields } from '@/lib/resources';

export default async function ProfilePage() {
  await requireAdmin();
  const profile = await db.profile.findUniqueOrThrow({ where: { id: 1 } });
  return <><h1>Profile</h1><RecordForm fields={profileFields} values={profile} action={saveProfile} submit="Save profile" /></>;
}
