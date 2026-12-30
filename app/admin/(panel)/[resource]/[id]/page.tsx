import Link from 'next/link';
import { notFound } from 'next/navigation';
import { saveRecord } from '@/app/admin/actions';
import { RecordForm } from '@/components/admin/Fields';
import { CreatedToast, DeleteProject, Screenshots } from '@/components/admin/Panels';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import type { Repo } from '@/lib/github';
import { resources, type Field } from '@/lib/resources';

/* eslint-disable @typescript-eslint/no-explicit-any */
export default async function EditPage({ params, searchParams }: {
  params: Promise<{ resource: string; id: string }>; searchParams: Promise<{ created?: string }>;
}) {
  await requireAdmin();
  const { resource: key, id } = await params;
  if (!Object.hasOwn(resources, key)) notFound();
  const resource = resources[key];
  const isNew = id === 'new';
  const record: any = isNew ? resource.defaults ?? {} : await (db as any)[resource.model].findUnique({
    where: { id }, ...(resource.model === 'project' ? { include: { images: { orderBy: { sortOrder: 'asc' } } } } : {}),
  });
  if (!record) notFound();

  const fields: Field[] = await Promise.all(resource.fields.map(async (field) => {
    if (field.optionsFrom === 'categories') {
      const categories = await db.skillCategory.findMany({ orderBy: { sortOrder: 'asc' } });
      return { ...field, options: categories.map((c) => ({ value: c.id, label: c.name })) };
    }
    if (field.optionsFrom === 'repos') {
      const settings = await db.siteSettings.findUnique({ where: { id: 1 } });
      const cache = settings ? await db.githubCache.findUnique({ where: { username: settings.githubUsername } }) : null;
      const names = ((cache?.repos ?? []) as unknown as Repo[]).map((r) => r.fullName);
      if (record.repoFullName && !names.includes(record.repoFullName)) names.push(record.repoFullName);
      return { ...field, options: names.map((n) => ({ value: n, label: n })) };
    }
    return field;
  }));

  return (
    <>
      <div className="page-head">
        <h1>{isNew ? `New ${resource.singular}` : String(record[resource.titleField])}</h1>
        <div className="toolbar">
          <Link className="btn" href={`/admin/${key}`}>Back to list</Link>
          {!isNew && resource.model === 'project' && record.visible && <a className="btn" href={`/projects/${record.slug}`} target="_blank">View on site</a>}
          {!isNew && <DeleteProject resource={key} id={id} title={String(record[resource.titleField])} />}
        </div>
      </div>
      {(await searchParams).created && <CreatedToast />}
      {!isNew && resource.model === 'project' && (
        <p className="muted">Created {record.createdAt.toLocaleDateString('en-GB')} · Updated {record.updatedAt.toLocaleDateString('en-GB')}</p>
      )}
      <RecordForm key={id} fields={fields} values={record} action={saveRecord.bind(null, key, id)} submit={isNew ? `Create ${resource.singular}` : 'Save changes'} />
      {!isNew && resource.model === 'project' && <Screenshots projectId={id} images={record.images} />}
    </>
  );
}
