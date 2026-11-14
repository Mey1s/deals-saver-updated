'use client';

import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { trackEvent, trackSearch } from '@/lib/analytics';
import { formatPrice, productHref } from '@/lib/products/format';
import styles from './SearchBox.module.css';

interface Suggestion {
  asin: string;
  title: string;
  image: string | null;
  price: number;
  discount: number;
}

interface SearchBoxProps {
  initialQuery?: string;
  onNavigate?: () => void;
}

export function SearchBox({ initialQuery = '', onNavigate }: SearchBoxProps) {
  const { t } = useTranslation('common');
  const router = useRouter();
  const listId = useId();
  const containerRef = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => setQuery(initialQuery), [initialQuery]);

  // Debounced autocomplete; aborts stale requests so results never arrive out of order.
  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products/autocomplete?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        const data = (await res.json()) as { suggestions?: Suggestion[] };
        setSuggestions(data.suggestions ?? []);
        setActive(-1);
      } catch {
        /* aborted or offline — keep previous suggestions */
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    onNavigate?.();
    router.push(href);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (active >= 0 && suggestions[active]) {
      openSuggestion(suggestions[active]);
      return;
    }
    const term = query.trim();
    if (term) trackSearch(term);
    go(term ? `/products?search=${encodeURIComponent(term)}` : '/products');
  };

  const openSuggestion = (suggestion: Suggestion) => {
    trackEvent('search_suggestion_click', { asin: suggestion.asin });
    go(productHref(suggestion));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  const showList = open && query.trim().length >= 2;

  return (
    <form ref={containerRef} className={styles.form} onSubmit={submit} role="search">
      <label htmlFor={`${listId}-input`} className="sr-only">
        {t('common.search')}
      </label>
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
      <input
        id={`${listId}-input`}
        className={styles.input}
        type="search"
        autoComplete="off"
        placeholder={t('common.store.searchPlaceholder')}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        maxLength={100}
      />
      <kbd className={styles.kbd} aria-hidden="true">
        ↵
      </kbd>

      {showList && (
        <ul id={listId} role="listbox" className={styles.list}>
          {suggestions.map((s, index) => (
            <li
              key={s.asin}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              className={styles.option}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => openSuggestion(s)}
              onMouseEnter={() => setActive(index)}
            >
              <span className={styles.thumb}>
                {s.image && <Image src={s.image} alt="" width={44} height={44} />}
              </span>
              <span className={styles.optionText}>
                <span className={styles.optionTitle}>{s.title}</span>
                <span className={styles.optionMeta}>
                  <strong>{formatPrice(s.price)}</strong>
                  {s.discount > 0 && <span className={styles.optionOff}>−{s.discount}%</span>}
                </span>
              </span>
            </li>
          ))}
          <li
            role="option"
            aria-selected={false}
            className={styles.all}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => go(`/products?search=${encodeURIComponent(query.trim())}`)}
          >
            {suggestions.length === 0 ? t('common.noResults') + ' — ' : ''}
            {t('common.store.seeAllResults', { term: query.trim() })} →
          </li>
        </ul>
      )}
    </form>
  );
}

/** Reads the current ?search= value. Must render inside <Suspense>. */
export function SearchBoxFromUrl(props: Omit<SearchBoxProps, 'initialQuery'>) {
  const params = useSearchParams();
  return <SearchBox {...props} initialQuery={params.get('search') ?? ''} />;
}
