'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { deleteRecord, moveRecord } from '@/app/admin/actions';
import { ActionButton } from './ui';

export type Row = { id: string; title: string; cells: string[]; group: string };

export function DataTable({ resource, headings, rows, groups }: { resource: string; headings: string[]; rows: Row[]; groups: string[] }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const needle = query.trim().toLowerCase();
  const shown = rows.filter((row) => (!group || row.group === group) && `${row.title} ${row.cells.join(' ')}`.toLowerCase().includes(needle));
  const filtered = !!(needle || group);
  return (
    <div className="panel">
      <div className="toolbar">
        <input type="search" placeholder="Search…" aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
        {groups.length > 1 && (
          <select aria-label="Filter" value={group} onChange={(e) => setGroup(e.target.value)}>
            <option value="">All</option>
            {groups.map((g) => <option key={g}>{g}</option>)}
          </select>
        )}
      </div>
      {shown.length === 0 ? <p className="empty">{rows.length ? 'Nothing matches your search.' : 'Nothing here yet.'}</p> : (
        <div className="table-scroll">
          <table>
            <thead><tr><th>Name</th>{headings.map((h) => <th key={h}>{h}</th>)}<th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {shown.map((row, index) => (
                <tr key={row.id}>
                  <td><Link href={`/admin/${resource}/${row.id}`}>{row.title}</Link></td>
                  {row.cells.map((cell, i) => <td key={i}>{cell}</td>)}
                  <td className="actions">
                    <ActionButton label={`Move ${row.title} up`} disabled={filtered || index === 0} action={() => moveRecord(resource, row.id, 'up')}><ArrowUp size={14} /></ActionButton>
                    <ActionButton label={`Move ${row.title} down`} disabled={filtered || index === shown.length - 1} action={() => moveRecord(resource, row.id, 'down')}><ArrowDown size={14} /></ActionButton>
                    <Link className="btn" href={`/admin/${resource}/${row.id}`} aria-label={`Edit ${row.title}`}><Pencil size={14} /></Link>
                    <ActionButton className="btn btn-danger" label={`Delete ${row.title}`} confirm={`Delete “${row.title}”? This cannot be undone.`} action={() => deleteRecord(resource, row.id)}><Trash2 size={14} /></ActionButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
