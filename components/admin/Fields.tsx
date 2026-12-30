'use client';

import Image from 'next/image';
import type { Field } from '@/lib/resources';
import { ActionForm } from './ui';
import type { Result } from '@/app/admin/actions';

export function RecordForm({ fields, values, action, submit }: {
  fields: Field[]; values: Record<string, unknown>; submit: string;
  action: (previous: Result, form: FormData) => Promise<Result>;
}) {
  return (
    <ActionForm action={action} submit={submit} className="panel admin-form">
      {(errors) => fields.map((field) => <FieldInput key={field.name} field={field} value={values[field.name]} error={errors[field.name]} />)}
    </ActionForm>
  );
}

function FieldInput({ field, value, error }: { field: Field; value: unknown; error?: string }) {
  const id = `f-${field.name}`;
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : Array.isArray(value) ? value.join('\n') : String(value ?? '');
  const shared = { id, name: field.name, required: field.required, 'aria-invalid': !!error };
  if (field.type === 'boolean') {
    return <label className="check"><input type="checkbox" name={field.name} defaultChecked={!!value} /> {field.label}</label>;
  }
  return (
    <div className={`field ${field.type === 'textarea' || field.type === 'list' || field.type === 'image' ? 'wide' : ''}`}>
      <label htmlFor={id}>{field.label}{field.required && ' *'}</label>
      {field.type === 'textarea' || field.type === 'list' ? <textarea {...shared} rows={field.name === 'about' || field.name === 'caseStudy' ? 10 : 4} defaultValue={text} />
        : field.type === 'select' ? (
          <select {...shared} defaultValue={text}>
            <option value="">{field.required ? 'Choose…' : 'None'}</option>
            {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        ) : field.type === 'image' ? (
          <>
            {text && <Image src={text} alt={`Current ${field.label.toLowerCase()}`} width={160} height={100} unoptimized className="preview" />}
            <input id={id} name={field.name} type="file" accept="image/png,image/jpeg,image/webp" />
            {text && <label className="check"><input type="checkbox" name={`${field.name}__remove`} /> Remove current image</label>}
          </>
        ) : <input {...shared} type={field.type} defaultValue={text} />}
      {(error || field.help) && <small className={error ? 'form-error' : ''}>{error || field.help}</small>}
    </div>
  );
}
