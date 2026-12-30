import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DataTable } from '@/components/admin/DataTable';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { resources } from '@/lib/resources';

/* eslint-disable @typescript-eslint/no-explicit-any */
export default async function ListPage({ params }: { params: Promise<{ resource: string }> }) {
  await requireAdmin();
  const { resource: key } = await params;
  if (!Object.hasOwn(resources, key)) notFound();
  const resource = resources[key];
  const categories = resource.model === 'skill' ? await db.skillCategory.findMany({ orderBy: { sortOrder: 'asc' } }) : [];
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));
  const items: any[] = await (db as any)[resource.model].findMany({
    orderBy: resource.model === 'skill' ? [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }] : [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  const format = (name: string, value: unknown) =>
    name === 'categoryId' ? categoryName.get(String(value)) ?? ''
    : typeof value === 'boolean' ? (value ? 'Yes' : 'No')
    : value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? '—');
  const groupField = resource.model === 'skill' ? 'categoryId' : resource.model === 'project' ? 'category' : resource.model === 'experience' ? 'type' : null;
  const rows = items.map((item) => ({
    id: item.id, title: String(item[resource.titleField]),
    cells: resource.columns.map((c) => format(c, item[c])),
    group: groupField ? format(groupField, item[groupField]) : '',
  }));
  return (
    <>
      <div className="page-head"><h1>{resource.title}</h1><Link className="button button-primary" href={`/admin/${key}/new`}>Add {resource.singular}</Link></div>
      <DataTable resource={key} rows={rows} groups={[...new Set(rows.map((r) => r.group).filter(Boolean))]}
        headings={resource.columns.map((c) => resource.fields.find((f) => f.name === c)?.label ?? c)} />
    </>
  );
}
