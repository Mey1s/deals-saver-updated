'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { CATEGORIES } from '@/constants/categories';
import type { IProduct } from '@/lib/db/models/product';
import { formatAffiliateLink } from '@/lib/utils';
import ProductCard from '@/components/product/ProductCard';
import styles from './ProductForm.module.css';

export interface FormState {
  affiliateLink: string;
  title: string;
  description: string;
  editorNote: string;
  price: string;
  originalPrice: string;
  category: string;
  imageUrls: string[];
  videoUrls: string[];
}

const EMPTY: FormState = {
  affiliateLink: '',
  title: '',
  description: '',
  editorNote: '',
  price: '',
  originalPrice: '',
  category: CATEGORIES[0].name,
  imageUrls: [''],
  videoUrls: [],
};

function discountOf(price: number, original: number): number {
  return original > price && price >= 0 ? Math.round(((original - price) / original) * 100) : 0;
}

/**
 * Add a product, or edit one when `asin` and `initial` are given
 * (edits are sent to PATCH /api/admin/products/[asin]).
 */
export default function ProductForm({ asin, initial }: { asin?: string; initial?: FormState } = {}) {
  const { t } = useTranslation('common');
  const editing = Boolean(asin && initial);
  const [form, setForm] = useState<FormState>(initial ?? EMPTY);
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
    setStatus(null);
  };

  const onField = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    update(event.target.name as keyof FormState, event.target.value as never);

  const updateList = (key: 'imageUrls' | 'videoUrls', index: number, value: string | null) => {
    const list = [...form[key]];
    if (value === null) list.splice(index, 1);
    else list[index] = value;
    update(key, key === 'imageUrls' && list.length === 0 ? [''] : list);
  };

  const price = Number.parseFloat(form.price) || 0;
  const originalPrice = Number.parseFloat(form.originalPrice) || 0;
  const discount = discountOf(price, originalPrice);

  const preview: IProduct = {
    _id: 'preview',
    asin: 'PREVIEW000',
    title: form.title || 'Product title',
    price,
    originalPrice: originalPrice || undefined,
    discount,
    category: form.category,
    imageUrls: form.imageUrls.filter((url) => /^https:\/\//.test(url)),
    videoUrls: [],
    affiliateLink: '#',
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);
    setStatus(null);
    try {
      const res = await fetch(editing ? `/api/admin/products/${asin}` : '/api/products/create', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // The server derives the ASIN, expanding amzn.to short links when needed.
          affiliateLink: formatAffiliateLink(form.affiliateLink.trim()),
          title: form.title,
          description: form.description,
          editorNote: form.editorNote,
          price,
          originalPrice: originalPrice || undefined,
          discount,
          category: form.category,
          imageUrls: form.imageUrls.map((url) => url.trim()).filter(Boolean),
          videoUrls: form.videoUrls.map((url) => url.trim()).filter(Boolean),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) throw new Error(data.message || 'Failed to save product');
      if (editing) {
        setStatus({ type: 'success', text: 'Changes saved and published.' });
      } else {
        setStatus({ type: 'success', text: t('common.form.productAddedSuccess') });
        setForm(EMPTY);
      }
      setDirty(false);
    } catch (error) {
      setStatus({ type: 'error', text: error instanceof Error ? error.message : 'Failed to add product' });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={styles.layout}>
      <form className={styles.form} onSubmit={onSubmit}>
        {status && (
          <p className={styles[status.type]} role={status.type === 'error' ? 'alert' : 'status'}>
            {status.text}
          </p>
        )}

        <label className={styles.field}>
          <span>{t('common.form.amazonAffiliateLink')}</span>
          <input name="affiliateLink" type="url" required value={form.affiliateLink} onChange={onField} placeholder="https://amzn.to/…" />
          <small>{t('common.form.affiliateLinkHelp')} Short amzn.to links are expanded automatically.</small>
        </label>

        <label className={styles.field}>
          <span>{t('common.form.productTitle')}</span>
          <input name="title" required maxLength={300} value={form.title} onChange={onField} />
        </label>

        <label className={styles.field}>
          <span>{t('common.form.productDescription')}</span>
          <textarea name="description" required rows={4} maxLength={5000} value={form.description} onChange={onField} />
        </label>

        <label className={styles.field}>
          <span>Our take (your own words — shown first on the product page)</span>
          <textarea
            name="editorNote"
            rows={6}
            maxLength={3000}
            value={form.editorNote}
            onChange={onField}
            placeholder="Is this discount real? Who is this product for, and who should skip it? How does it compare with alternatives? Anything from your own experience?"
          />
          <small>
            {form.editorNote.trim().split(/\s+/).filter(Boolean).length} words. Aim for 80–200. This is what makes the page
            worth more than Amazon&apos;s listing.
          </small>
        </label>

        <div className={styles.row}>
          <label className={styles.field}>
            <span>{t('common.form.currentPrice')}</span>
            <input name="price" type="number" required min="0" step="0.01" inputMode="decimal" value={form.price} onChange={onField} />
          </label>
          <label className={styles.field}>
            <span>{t('common.form.originalPrice')}</span>
            <input name="originalPrice" type="number" min="0" step="0.01" inputMode="decimal" value={form.originalPrice} onChange={onField} />
          </label>
          <div className={styles.discount} aria-live="polite">
            <span>Discount</span>
            <strong>{discount > 0 ? `−${discount}%` : '—'}</strong>
          </div>
        </div>

        <label className={styles.field}>
          <span>{t('common.form.category')}</span>
          <select name="category" value={form.category} onChange={onField}>
            {CATEGORIES.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <fieldset className={styles.field}>
          <legend>{t('common.form.imageUrls')}</legend>
          {form.imageUrls.map((url, index) => (
            <div key={index} className={styles.listRow}>
              <input
                type="url"
                required={index === 0}
                value={url}
                onChange={(e) => updateList('imageUrls', index, e.target.value)}
                placeholder="https://m.media-amazon.com/images/I/…jpg"
                aria-label={`${t('common.form.imageUrl')} ${index + 1}`}
              />
              {form.imageUrls.length > 1 && (
                <button type="button" onClick={() => updateList('imageUrls', index, null)} aria-label={`Remove image ${index + 1}`}>
                  ×
                </button>
              )}
            </div>
          ))}
          <button type="button" className={styles.add} onClick={() => update('imageUrls', [...form.imageUrls, ''])}>
            + Add image
          </button>
          <small>{t('common.form.imageUrlHelp')}</small>
        </fieldset>

        <fieldset className={styles.field}>
          <legend>{t('common.form.videoUrls')}</legend>
          {form.videoUrls.map((url, index) => (
            <div key={index} className={styles.listRow}>
              <input
                type="url"
                value={url}
                onChange={(e) => updateList('videoUrls', index, e.target.value)}
                placeholder="https://www.youtube.com/embed/…"
                aria-label={`Video URL ${index + 1}`}
              />
              <button type="button" onClick={() => updateList('videoUrls', index, null)} aria-label={`Remove video ${index + 1}`}>
                ×
              </button>
            </div>
          ))}
          <button type="button" className={styles.add} onClick={() => update('videoUrls', [...form.videoUrls, ''])}>
            + Add video
          </button>
          <small>{t('common.form.videoUrlHelp')} Embeds from YouTube and Vimeo are shown on the product page.</small>
        </fieldset>

        <button type="submit" className="btn btn-primary" disabled={pending}>
          {editing ? (pending ? 'Saving…' : 'Save changes') : pending ? t('common.form.adding') : t('common.form.addProduct')}
        </button>
      </form>

      <aside className={styles.preview} aria-label="Live preview">
        <p className={styles.previewLabel}>Live preview</p>
        <div className={styles.previewCard}>
          <ProductCard product={preview} />
        </div>
        <details className={styles.help}>
          <summary>{t('common.form.siteStripeInstructions')}</summary>
          <ol>
            {[1, 2, 3, 4, 5, 6].map((step) => (
              <li key={step}>
                <strong>{t(`common.form.step${step}Title`)}</strong> {t(`common.form.step${step}Description`)}
              </li>
            ))}
          </ol>
          <p>{t('common.form.siteStripeNote')}</p>
        </details>
      </aside>
    </div>
  );
}
