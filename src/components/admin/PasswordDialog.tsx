'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import styles from './admin-ui.module.css';

interface Request {
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  needsPassword?: boolean;
  resolve: (password: string | null) => void;
}

/**
 * Confirmation dialog, optionally asking for the admin's password ("sudo").
 *
 *   const { confirm, dialog } = useConfirm();
 *   const password = await confirm({ title, body, needsPassword: true });
 *   if (password === null) return; // cancelled
 */
export function useConfirm() {
  const [request, setRequest] = useState<Request | null>(null);

  const confirm = useCallback(
    (opts: Omit<Request, 'resolve' | 'confirmLabel'> & { confirmLabel?: string }) =>
      new Promise<string | null>((resolve) => setRequest({ confirmLabel: 'Confirm', ...opts, resolve })),
    []
  );

  const close = (value: string | null) => {
    request?.resolve(value);
    setRequest(null);
  };

  return { confirm, dialog: request ? <ConfirmDialog request={request} onClose={close} /> : null };
}

function ConfirmDialog({ request, onClose }: { request: Request; onClose: (value: string | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [password, setPassword] = useState('');

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (request.needsPassword && !password) return;
    onClose(request.needsPassword ? password : '');
  };

  return (
    <dialog ref={ref} className={styles.dialog} onCancel={() => onClose(null)} aria-labelledby="confirm-title">
      <form onSubmit={submit}>
        <h2 id="confirm-title">{request.title}</h2>
        <p>{request.body}</p>
        {request.needsPassword && (
          <label className={styles.field}>
            <span>Your password</span>
            <input
              type="password"
              autoComplete="current-password"
              autoFocus
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <small>For safety, high-impact actions need your password again.</small>
          </label>
        )}
        <div className={styles.dialogActions}>
          <button type="button" className="btn btn-ghost" onClick={() => onClose(null)}>
            Cancel
          </button>
          <button type="submit" className={`btn ${request.danger ? styles.dangerBtn : 'btn-primary'}`} autoFocus={!request.needsPassword}>
            {request.confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
