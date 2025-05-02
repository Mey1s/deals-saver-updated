'use client';

import React from 'react';
import styles from './TestComponent.module.css';

export default function TestComponent() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>CSS Module Test</h1>
      <p className={styles.text}>This is a test component to verify CSS modules are working.</p>
    </div>
  );
} 