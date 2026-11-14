'use client';

import Image from 'next/image';
import { useRef, useState, type KeyboardEvent } from 'react';
import { trackEvent } from '@/lib/analytics';
import { PLACEHOLDER_IMAGE } from '@/lib/products/format';
import DiscountStamp from './DiscountStamp';
import styles from './Gallery.module.css';

interface GalleryProps {
  images: string[];
  title: string;
  discount: number;
}

export default function Gallery({ images, title, discount }: GalleryProps) {
  const photos = images.filter(Boolean).length > 0 ? images.filter(Boolean) : [PLACEHOLDER_IMAGE];
  const [index, setIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const show = (next: number) => {
    const wrapped = (next + photos.length) % photos.length;
    setIndex(wrapped);
    trackEvent('gallery_navigate', { index: wrapped });
  };

  const openLightbox = () => {
    dialogRef.current?.showModal();
    trackEvent('gallery_fullscreen_open', { index });
  };

  const onDialogKey = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') show(index + 1);
    if (event.key === 'ArrowLeft') show(index - 1);
  };

  return (
    <div className={styles.gallery}>
      <button type="button" className={styles.main} onClick={openLightbox} aria-label="Enlarge image">
        <Image
          src={photos[index]}
          alt={`${title} — image ${index + 1} of ${photos.length}`}
          fill
          sizes="(max-width: 900px) 100vw, 560px"
          className={styles.mainImage}
          priority
        />
        <span className={styles.zoomHint} aria-hidden="true">
          ⤢ Zoom
        </span>
      </button>
      <DiscountStamp discount={discount} size="lg" className={styles.stamp} />

      {photos.length > 1 && (
        <ul className={styles.thumbs} aria-label="Product images">
          {photos.map((src, i) => (
            <li key={src + i}>
              <button
                type="button"
                className={styles.thumb}
                aria-current={i === index ? 'true' : undefined}
                aria-label={`Show image ${i + 1}`}
                onClick={() => show(i)}
              >
                <Image src={src} alt="" width={72} height={72} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        onKeyDown={onDialogKey}
        onClick={(event) => event.target === dialogRef.current && dialogRef.current?.close()}
        aria-label={`${title} images`}
      >
        <div className={styles.dialogInner}>
          <Image src={photos[index]} alt={`${title} — image ${index + 1}`} fill sizes="90vw" className={styles.dialogImage} />
        </div>
        <button type="button" className={`${styles.dialogBtn} ${styles.close}`} onClick={() => dialogRef.current?.close()} aria-label="Close">
          ×
        </button>
        {photos.length > 1 && (
          <>
            <button type="button" className={`${styles.dialogBtn} ${styles.prev}`} onClick={() => show(index - 1)} aria-label="Previous image">
              ←
            </button>
            <button type="button" className={`${styles.dialogBtn} ${styles.next}`} onClick={() => show(index + 1)} aria-label="Next image">
              →
            </button>
            <p className={styles.counter}>
              {index + 1} / {photos.length}
            </p>
          </>
        )}
      </dialog>
    </div>
  );
}
