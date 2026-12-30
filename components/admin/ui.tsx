'use client';

import { createContext, useActionState, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, useTransition, type ReactNode } from 'react';
import { unstable_rethrow } from 'next/navigation';
import type { Result } from '@/app/admin/actions';

type Toast = { id: number; ok: boolean; message: string };
const ToastContext = createContext<(ok: boolean, message: string) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(0);
  const push = useCallback((ok: boolean, message: string) => {
    const id = ++next.current;
    setToasts((list) => [...list, { id, ok, message }]);
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4500);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`toast ${t.ok ? 'toast-ok' : 'toast-error'}`}>{t.message}</div>)}
      </div>
    </ToastContext.Provider>
  );
}

type Action = (previous: Result, form: FormData) => Promise<Result>;

/** A form bound to a server action. Keeps what was typed when validation fails. */
/** False during server rendering and until React has attached its handlers. */
export const useHydrated = () => useSyncExternalStore(() => () => {}, () => true, () => false);

export function ActionForm({ action, children, submit, className = '', resetOnSuccess = false }: {
  action: Action; children: ReactNode | ((errors: Record<string, string>) => ReactNode); submit: string; className?: string; resetOnSuccess?: boolean;
}) {
  const [state, run, pending] = useActionState(action, null);
  const [, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const toast = useToast();
  const ready = useHydrated();
  useEffect(() => {
    if (!state) return;
    toast(state.ok, state.message);
    if (state.ok) {
      if (resetOnSuccess) form.current?.reset();
      else form.current?.querySelectorAll<HTMLInputElement>('input[type=file], input[name$="__remove"]').forEach((input) => {
        if (input.type === 'file') input.value = ''; else input.checked = false;
      });
    }
  }, [state, toast, resetOnSuccess]);
  return (
    <form ref={form} method="post" className={className} onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); start(() => run(data)); }}>
      {typeof children === 'function' ? children(state?.errors ?? {}) : children}
      {state && !state.ok && <p className="form-error" role="alert">{state.message}</p>}
      <button className="button button-primary" type="submit" disabled={!ready || pending}>{pending ? 'Working…' : submit}</button>
    </form>
  );
}

/** Runs a server action from a button, with an optional confirmation dialog. */
export function ActionButton({ action, children, confirm, className = 'btn', label, disabled }: {
  action: () => Promise<Result>; children: ReactNode; confirm?: string; className?: string; label?: string; disabled?: boolean;
}) {
  const [pending, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  const toast = useToast();
  const run = () => start(async () => {
    try {
      const result = await action();
      if (result) toast(result.ok, result.message);
    } catch (error) {
      unstable_rethrow(error);
      toast(false, 'Something went wrong. Please try again.');
    }
  });
  return (
    <>
      <button type="button" className={className} aria-label={label} title={label} disabled={pending || disabled} onClick={() => (confirm ? dialog.current?.showModal() : run())}>{children}</button>
      {confirm && (
        <dialog ref={dialog} className="confirm">
          <p>{confirm}</p>
          <div>
            <button type="button" className="btn" onClick={() => dialog.current?.close()} autoFocus>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={() => { dialog.current?.close(); run(); }}>Confirm</button>
          </div>
        </dialog>
      )}
    </>
  );
}
