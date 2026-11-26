import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from '../content.module.css';
import { SITE } from '@/lib/site';
import { LEGAL } from '@/lib/legal';

export interface GuideMeta {
  slug: string;
  title: string;
  description: string;
  /** ISO date (YYYY-MM-DD) the guide was last reviewed. */
  updated: string;
  readMinutes: number;
}

const dateLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

/** Shared shell for guide pages: title, byline, date, Article structured data and a footer CTA. */
export default function GuideArticle({ meta, children }: { meta: GuideMeta; children: ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: meta.title,
    description: meta.description,
    dateModified: meta.updated,
    author: { '@type': 'Person', name: LEGAL.operator },
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    mainEntityOfPage: `${SITE.url}/guides/${meta.slug}`,
  };

  return (
    <div className={styles.container}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <article className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <p>
            <Link href="/guides">← All guides</Link>
          </p>
          <h1 className={styles.pageTitle}>{meta.title}</h1>
          <p>
            By {LEGAL.operator} · Updated <time dateTime={meta.updated}>{dateLabel.format(new Date(`${meta.updated}T00:00:00Z`))}</time> ·{' '}
            {meta.readMinutes} min read
          </p>

          <div className={styles.pageContent}>
            {children}

            <div className={styles.sectionDivider}></div>
            <p>
              Every deal on {SITE.name} shows its own daily price history and the time its price was last checked.{' '}
              <Link href="/products">Browse today&apos;s deals</Link> or read <Link href="/how-it-works">how the site works</Link>.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
