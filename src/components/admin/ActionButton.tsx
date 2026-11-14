'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminFetch } from './adminFetch';
import { useConfirm } from './PasswordDialog';

/** Button that POSTs to an admin endpoint, shows the result and refreshes the page. */
export default function ActionButton({
  url,
  label,
  busyLabel = 'Working…',
  confirmText,
  className = 'btn btn-ghost',
}: {
  url: string;
  label: string;
  busyLabel?: string;
  confirmText?: string;
  className?: string;
}) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [state, setState] = useState<{ busy: boolean; message?: string; error?: boolean }>({ busy: false });

  async function run() {
    if (confirmText && (await confirm({ title: label, body: confirmText })) === null) return;
    setState({ busy: true });
    try {
      const data = await adminFetch(url, 'POST');
      setState({ busy: false, message: data.message });
      router.refresh();
    } catch (error) {
      setState({ busy: false, error: true, message: error instanceof Error ? error.message : 'Failed' });
    }
  }

  return (
    <div>
      <button type="button" className={className} onClick={run} disabled={state.busy} aria-busy={state.busy}>
        {state.busy ? busyLabel : label}
      </button>
      {state.message && (
        <p role="status" style={{ margin: '8px 0 0', fontSize: '0.85rem', color: state.error ? 'var(--tag)' : 'var(--ink-2)' }}>
          {state.message}
        </p>
      )}
      {dialog}
    </div>
  );
}
