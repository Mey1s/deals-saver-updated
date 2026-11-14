'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { CATEGORY_NAMES } from '@/constants/categories';
import type { ImportResult } from '@/lib/admin/amazon';
import { adminFetch } from './adminFetch';
import styles from './admin-ui.module.css';

const ASIN = /(?:\/(?:dp|gp\/product|product)\/)?\b([A-Z0-9]{10})\b/gi;

export default function ImportForm() {
  const [text, setText] = useState('');
  const [category, setCategory] = useState('');
  const [pin, setPin] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  const detected = [...new Set([...text.matchAll(ASIN)].map((m) => m[1].toUpperCase()))].filter((a) => /\d/.test(a) || a.startsWith('B0'));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await adminFetch<ImportResult>('/api/admin/products/import', 'POST', { asins: detected.slice(0, 30), category, pin }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.card} onSubmit={submit}>
      <label className={styles.field}>
        <span>ASINs or Amazon links</span>
        <textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={'B0CHX1W1XY\nhttps://www.amazon.com/dp/B09V3KXJPB\n…'}
          spellCheck={false}
        />
        <small>
          One per line, or separated by commas. Up to 30 at a time.{' '}
          {detected.length > 0 && <strong>{Math.min(detected.length, 30)} detected.</strong>}
        </small>
      </label>

      <div className={styles.formRow}>
        <label className={styles.field}>
          <span>Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Detect automatically</option>
            {CATEGORY_NAMES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className={styles.checkField}>
          <input type="checkbox" checked={pin} onChange={(e) => setPin(e.target.checked)} />
          <span>
            <strong>Pin these products</strong>
            <small>Keep them listed when the discount ends (otherwise the daily sync hides them).</small>
          </span>
        </label>
      </div>

      <button type="submit" className="btn btn-primary" disabled={busy || detected.length === 0}>
        {busy ? 'Fetching from Amazon…' : `Import ${detected.length ? Math.min(detected.length, 30) : ''} product${detected.length === 1 ? '' : 's'}`}
      </button>

      {error && <p className={styles.errorNote} role="alert">{error}</p>}
      {result && (
        <div className={styles.okNote} role="status">
          <p>
            <strong>{result.imported.length}</strong> added, <strong>{result.updated.length}</strong> already in the store (prices refreshed),{' '}
            <strong>{result.failed.length}</strong> skipped.
          </p>
          {result.imported.length > 0 && (
            <p>
              New:{' '}
              {result.imported.map((asin) => (
                <Link key={asin} href={`/admin/products/${asin}`} className={styles.chip}>{asin}</Link>
              ))}
            </p>
          )}
          {result.failed.length > 0 && (
            <ul className={styles.failList}>
              {result.failed.map((f) => (
                <li key={f.asin}><code>{f.asin}</code>: {f.reason}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
