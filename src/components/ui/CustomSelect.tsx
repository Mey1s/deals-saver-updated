'use client';

import React, { useState, useRef, useEffect, useId } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import styles from './CustomSelect.module.css';

interface Option {
  value: string;
  label: string;
  iconComponent?: React.ReactNode;
}

interface CustomSelectProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  isDisabled?: boolean;
  isDark?: boolean;
  style?: React.CSSProperties;
  id?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
}

export default function CustomSelect({
  options,
  value,
  onChange,
  className = '',
  placeholder = 'Select an option',
  isDisabled = false,
  isDark = false,
  style,
  id,
  ariaLabel,
  ariaLabelledBy,
  ariaDescribedBy,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const reactId = useId();
  const selectId = id || `custom-select-${reactId}`;
  const listboxId = `${selectId}-listbox`;

  // Get the currently selected option
  const selectedOption = options.find(option => option.value === value);

  // Toggle dropdown open/close
  const toggleDropdown = () => {
    if (!isDisabled) {
      setIsOpen(!isOpen);
    }
  };

  // Handle option selection
  const handleOptionClick = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div 
      ref={selectRef} 
      className={`${styles.selectContainer} ${className}`}
      id={selectId}
      role="combobox"
      aria-expanded={isOpen}
      aria-controls={listboxId}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      tabIndex={0}
    >
      <div
        className={`
          ${styles.select} 
          ${isDark ? styles.darkSelect : styles.lightSelect}
          ${isOpen ? styles.selectActive : ''}
          ${isDisabled ? styles.disabled : ''}
        `}
        onClick={toggleDropdown}
        style={style}
      >
        <div className="flex items-center">
          {selectedOption ? (
            <>
              {selectedOption.iconComponent && (
                <span className={styles.optionIcon}>{selectedOption.iconComponent}</span>
              )}
              <span>{selectedOption.label}</span>
            </>
          ) : (
            <span className={`${styles.placeholder} ${isDark ? styles.darkPlaceholder : styles.lightPlaceholder}`}>
              {placeholder}
            </span>
          )}
        </div>
        <ChevronDownIcon
          className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
        />
      </div>
      
      {isOpen && (
        <ul 
          className={`${styles.dropdown} ${isDark ? styles.darkDropdown : styles.lightDropdown}`}
          role="listbox"
          id={listboxId}
          style={style}
        >
          {options.map((option) => (
            <li
              key={option.value}
              className={`
                ${styles.option} 
                ${isDark ? styles.darkOption : styles.lightOption}
                ${value === option.value ? 
                  (isDark ? styles.darkSelectedOption : styles.lightSelectedOption) : ''}
              `}
              onClick={() => handleOptionClick(option.value)}
              role="option"
              aria-selected={value === option.value}
            >
              {option.iconComponent && (
                <span className={styles.optionIcon}>{option.iconComponent}</span>
              )}
              <span>{option.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
} 