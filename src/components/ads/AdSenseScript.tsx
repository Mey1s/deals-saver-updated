'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { adsAllowedOn } from '@/lib/utils/adsConfig';

const SCRIPT_ID = 'adsbygoogle-js';

/**
 * Loads adsbygoogle.js once, but never on routes that must not carry ads (admin,
 * login), so Auto ads cannot place anything there either. Injected by hand rather
 * than with next/script, whose extra attributes AdSense warns about.
 * Site ownership is verified by the google-adsense-account <meta> in the layout.
 */
export function AdSenseScript({ client }: { client: string }) {
  const pathname = usePathname();
  const allowed = adsAllowedOn(pathname);

  useEffect(() => {
    if (!allowed || document.getElementById(SCRIPT_ID)) return;
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    document.head.appendChild(script);
  }, [allowed, client]);

  return null;
}
