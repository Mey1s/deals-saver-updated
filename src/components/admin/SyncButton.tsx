'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SyncButton({ disabled }: { disabled?: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<{ busy: boolean; message?: string; error?: boolean }>({ busy: false });

  async function run() {
    setState({ busy: true, message: 'Syncing with Amazon… this can take a few minutes.' });
    try {
      const response = await fetch('/api/admin/deals/sync', { method: 'POST' });
      const body = await response.json().catch(() => ({}));
      if (!response.ok && !('imported' in body)) throw new Error(body.message || `Request failed (${response.status})`);
      setState({
        busy: false,
        error: !body.ok,
        message: body.ok
          ? `Done: ${body.imported} new, ${body.updated + body.refreshed} updated, ${body.deactivated + body.staleHidden} hidden.`
          : `Sync failed: ${body.errors?.[0] ?? 'unknown error'}`,
      });
      router.refresh();
    } catch (error) {
      setState({ busy: false, error: true, message: error instanceof Error ? error.message : 'Sync failed' });
    }
  }

  return (
    <div>
      <button type="button" className="btn btn-ink" onClick={run} disabled={disabled || state.busy} aria-busy={state.busy}>
        {state.busy ? 'Syncing…' : 'Sync now'}
      </button>
      {state.message && (
        <p role="status" style={{ margin: '10px 0 0', color: state.error ? 'var(--tag)' : 'var(--ink-2)', fontSize: '0.9rem' }}>
          {state.message}
        </p>
      )}
    </div>
  );
}
