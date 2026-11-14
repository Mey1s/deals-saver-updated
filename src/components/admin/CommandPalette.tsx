'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ADMIN_LINKS } from './AdminNav';
import styles from './admin-ui.module.css';

interface Command {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

/** ⌘K / Ctrl+K: jump to any admin page, or search products by title or ASIN. */
export default function CommandPalette() {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setIndex(0);
      ref.current?.showModal();
    } else ref.current?.close();
  }, [open]);

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => {
      setOpen(false);
      router.push(href);
    };
    const q = query.trim();
    const pages = ADMIN_LINKS.map((link) => ({ id: link.href, label: link.label, hint: 'Go to', run: go(link.href) }));
    const extra: Command[] = [
      { id: 'hidden', label: 'Hidden products', hint: 'Filter', run: go('/admin/products?status=hidden') },
      { id: 'stale', label: 'Products with stale prices', hint: 'Filter', run: go('/admin/products?status=stale') },
      { id: 'store', label: 'Open the store', hint: 'Go to', run: go('/') },
    ];
    const all = [...pages, ...extra].filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
    if (q) all.push({ id: 'search', label: `Search products for “${q}”`, hint: 'Search', run: go(`/admin/products?q=${encodeURIComponent(q)}`) });
    return all;
  }, [query, router]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIndex((i) => Math.min(i + 1, commands.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      commands[index]?.run();
    }
  };

  return (
    <dialog ref={ref} className={styles.palette} onClose={() => setOpen(false)} aria-label="Command palette">
      {open && (
        <>
          <input
            autoFocus
            className={styles.paletteInput}
            placeholder="Type a page, or search products…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={commands[index] ? `cmd-${commands[index].id}` : undefined}
          />
          <ul id="palette-list" role="listbox" className={styles.paletteList}>
            {commands.map((command, i) => (
              <li
                key={command.id}
                id={`cmd-${command.id}`}
                role="option"
                aria-selected={i === index}
                onMouseEnter={() => setIndex(i)}
                onClick={command.run}
              >
                <span>{command.label}</span>
                <small>{command.hint}</small>
              </li>
            ))}
            {commands.length === 0 && <li className={styles.muted}>No matches</li>}
          </ul>
        </>
      )}
    </dialog>
  );
}
