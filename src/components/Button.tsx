'use client';

import { ButtonHTMLAttributes, ReactNode, forwardRef } from 'react';
import { mergeClasses } from '@/lib/css-utils';
import styles from './Button.module.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  className?: string;
  isLoading?: boolean;
  variant?: 'default' | 'outline' | 'ghost' | 'link' | 'secondary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  rounded?: 'default' | 'full';
}

// Create Button component with forwardRef for proper typing and refs
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant = 'default', 
    size = 'default', 
    rounded = 'default', 
    children, 
    isLoading = false, 
    disabled, 
    ...props 
  }, ref) => {
    // Dynamically generate class names based on props
    const buttonClasses = mergeClasses(
      styles.button,
      styles[variant],
      styles[`size${size.charAt(0).toUpperCase() + size.slice(1)}`],
      styles[`rounded${rounded.charAt(0).toUpperCase() + rounded.slice(1)}`],
      className
    );

    return (
      <button
        className={buttonClasses}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <div className={styles.spinner} />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button }; 