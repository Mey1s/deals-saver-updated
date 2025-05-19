'use client';

import { useEffect, useRef } from 'react';

/**
 * AriaEnhancer component
 * 
 * This component applies additional WAI-ARIA enhancements to elements 
 * dynamically based on their rendered state. It focuses on:
 * 
 * 1. Making sure elements have proper aria roles
 * 2. Applying aria-live regions to dynamic content
 * 3. Ensuring proper keyboard interactions
 * 4. Enhancing accordion, tab, dialog, and other complex components
 */
const AriaEnhancer = () => {
  // Keep track of mutation observer for cleanup
  const observer = useRef<MutationObserver | null>(null);

  useEffect(() => {
    // Process the DOM initially
    enhanceDom();

    // Watch for DOM changes and enhance new elements
    observer.current = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (
          mutation.type === 'childList' ||
          mutation.type === 'attributes' ||
          mutation.type === 'characterData'
        ) {
          enhanceDom();
          break;
        }
      }
    });

    // Start observing the document
    observer.current.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'aria-*'],
    });

    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
    };
  }, []);

  /**
   * Main function to enhance the DOM with proper ARIA attributes
   */
  const enhanceDom = () => {
    enhanceAccordions();
    enhanceDialogs();
    enhanceDynamicContent();
    enhanceAlerts();
    enhanceMenus();
  };

  /**
   * Enhance accordions and disclosure widgets
   */
  const enhanceAccordions = () => {
    // Find elements with data-accordion or elements that look like accordions
    document.querySelectorAll('[data-accordion], .accordion, [class*="accordion"]').forEach((accordion) => {
      // Find headers within accordion
      const headers = accordion.querySelectorAll('button, [class*="header"], [class*="title"]');

      headers.forEach((header, index) => {
        if (!(header instanceof HTMLElement)) return;

        // Set role button if not a button element
        if (header.tagName.toLowerCase() !== 'button') {
          header.setAttribute('role', 'button');
        }

        // Check if aria-expanded is missing
        if (!header.hasAttribute('aria-expanded')) {
          const isExpanded = header.classList.contains('active') || 
                            header.classList.contains('open') ||
                            header.classList.contains('expanded');
          header.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
        }

        // Find the associated content panel
        const panel = header.nextElementSibling as HTMLElement;
        if (panel) {
          // Generate IDs if missing
          if (!header.id) {
            header.id = `accordion-header-${index}`;
          }
          if (!panel.id) {
            panel.id = `accordion-panel-${index}`;
          }

          // Connect header and panel with ARIA attributes
          header.setAttribute('aria-controls', panel.id);
          panel.setAttribute('aria-labelledby', header.id);
          panel.setAttribute('role', 'region');
        }
      });
    });
  };

  /**
   * Enhance modal dialogs
   */
  const enhanceDialogs = () => {
    // Find elements that look like dialogs or modals
    document.querySelectorAll('.modal, [class*="modal"], [class*="dialog"], [role="dialog"]').forEach((dialog, index) => {
      if (!(dialog instanceof HTMLElement)) return;

      // Set dialog role if missing
      if (!dialog.hasAttribute('role')) {
        dialog.setAttribute('role', 'dialog');
      }

      // Set aria-modal attribute
      if (!dialog.hasAttribute('aria-modal')) {
        dialog.setAttribute('aria-modal', 'true');
      }

      // Find dialog title
      const title = dialog.querySelector('h1, h2, h3, h4, h5, h6, [class*="title"]');
      if (title) {
        // Generate ID if missing
        if (!title.id) {
          title.id = `dialog-title-${index}`;
        }
        // Link dialog to title
        dialog.setAttribute('aria-labelledby', title.id);
      }

      // Find description or content
      const content = dialog.querySelector('[class*="content"], [class*="body"]');
      if (content) {
        // Generate ID if missing
        if (!content.id) {
          content.id = `dialog-content-${index}`;
        }
        // Link dialog to content for description
        dialog.setAttribute('aria-describedby', content.id);
      }
    });
  };

  /**
   * Enhance dynamic content areas
   */
  const enhanceDynamicContent = () => {
    // Find elements that might contain dynamic content
    document.querySelectorAll('[data-dynamic], [class*="products"], [class*="results"], [class*="list"]').forEach((element) => {
      if (!(element instanceof HTMLElement)) return;

      // Add live region if this might be updated dynamically
      if (!element.hasAttribute('aria-live') && 
          (element.classList.contains('dynamic') || 
           element.hasAttribute('data-dynamic'))) {
        element.setAttribute('aria-live', 'polite');
        element.setAttribute('aria-atomic', 'false');
      }
    });
  };

  /**
   * Enhance alert and notification elements
   */
  const enhanceAlerts = () => {
    // Find elements that look like alerts or notifications
    document.querySelectorAll('[class*="alert"], [class*="notification"], [class*="toast"]').forEach((element) => {
      if (!(element instanceof HTMLElement)) return;

      // Add appropriate role if missing
      if (!element.hasAttribute('role')) {
        element.setAttribute('role', 'alert');
      }

      // Add live region attributes if missing
      if (!element.hasAttribute('aria-live')) {
        element.setAttribute('aria-live', 'assertive');
        element.setAttribute('aria-atomic', 'true');
      }
    });
  };

  /**
   * Enhance menu and dropdown components
   */
  const enhanceMenus = () => {
    // Find elements that look like menus or dropdowns
    document.querySelectorAll('[class*="menu"], [class*="dropdown"], nav').forEach((menu) => {
      if (!(menu instanceof HTMLElement)) return;

      // For dropdowns or dynamic menus, add appropriate attributes
      if (menu.classList.contains('dropdown') || menu.classList.contains('menu')) {
        // Find the trigger button
        const trigger = menu.previousElementSibling;
        if (trigger instanceof HTMLElement && (trigger.tagName === 'BUTTON' || trigger.tagName === 'A')) {
          if (!trigger.hasAttribute('aria-expanded')) {
            const isExpanded = menu.classList.contains('open') || 
                               menu.classList.contains('active') ||
                               menu.style.display !== 'none';
            trigger.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
          }

          // Generate IDs if missing
          if (!trigger.id) {
            trigger.id = `menu-trigger-${Math.random().toString(36).substring(2, 11)}`;
          }
          if (!menu.id) {
            menu.id = `menu-content-${Math.random().toString(36).substring(2, 11)}`;
          }

          // Connect trigger and menu
          trigger.setAttribute('aria-controls', menu.id);
          menu.setAttribute('aria-labelledby', trigger.id);
        }

        // Add navigation role if missing
        if (!menu.hasAttribute('role')) {
          menu.setAttribute('role', 'menu');
        }

        // Make menu items accessible
        menu.querySelectorAll('a, button, [role="menuitem"]').forEach((item) => {
          if (!(item instanceof HTMLElement)) return;
          if (!item.hasAttribute('role')) {
            item.setAttribute('role', 'menuitem');
          }
          if (!item.hasAttribute('tabindex')) {
            item.setAttribute('tabindex', '0');
          }
        });
      }
    });
  };

  // This component doesn't render anything
  return null;
};

export default AriaEnhancer;
