'use client';

import React from 'react';
import '../styles/accessibility.css';

interface SkipToContentProps {
  contentId: string;
  label?: string;
}

/**
 * SkipToContent component provides a way for keyboard users to skip navigation
 * and go straight to the main content of the page
 */
const SkipToContent: React.FC<SkipToContentProps> = ({
  contentId,
  label = 'Skip to main content',
}) => {
  return (
    <a href={`#${contentId}`} className="skip-to-content">
      {label}
    </a>
  );
};

export default SkipToContent;
