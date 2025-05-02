'use client';

import React from 'react';
import styles from './styles.module.css';

export default function CssTest() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>CSS Module Test Page</h1>
      <p className={styles.paragraph}>This is a test page to verify CSS modules are working properly.</p>
      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Test Card</h2>
        <p className={styles.cardText}>This is a card with CSS module styling.</p>
      </div>
    </div>
  );
} 