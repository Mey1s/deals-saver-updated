import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Suspense } from 'react';
import { Bricolage_Grotesque, Geist, Geist_Mono } from 'next/font/google';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { I18nProvider } from '@/components/I18nProvider';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import AnalyticsProvider from '@/components/AnalyticsProvider';
import { AdSenseScript, HeaderAd, FooterAd } from '@/components/ads';
import { GoogleCMP } from '@/components/consent';
import { adsenseClientId, shouldShowAds } from '@/lib/utils/adsConfig';
import { CONSENT_BOOTSTRAP } from '@/lib/consent';
import { SITE } from '@/lib/site';

const bricolage = Bricolage_Grotesque({ variable: '--font-bricolage', subsets: ['latin'], display: 'swap' });
const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'], display: 'swap' });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'], display: 'swap' });

const ADSENSE_CLIENT = adsenseClientId();

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { template: `%s · ${SITE.name}`, default: `${SITE.name} — ${SITE.tagline}` },
  description: SITE.description,
  keywords: ['amazon deals', 'discounts', 'price drops', 'coupons', 'online shopping'],
  openGraph: { siteName: SITE.name, type: 'website' },
  // Lets AdSense verify site ownership even while ads are switched off.
  ...(ADSENSE_CLIENT ? { other: { 'google-adsense-account': ADSENSE_CLIENT } } : {}),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5efe3' },
    { media: '(prefers-color-scheme: dark)', color: '#15130f' },
  ],
};

/** Applies the saved or system theme before first paint to avoid a flash of the wrong theme. */
const themeBootstrap = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})();`;

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const showAds = shouldShowAds();

  return (
    <html lang="en" className={`${bricolage.variable} ${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        {/* Consent defaults must be set before any Google tag loads. */}
        <script dangerouslySetInnerHTML={{ __html: CONSENT_BOOTSTRAP }} />
      </head>
      <body suppressHydrationWarning>
        {showAds && ADSENSE_CLIENT && <AdSenseScript client={ADSENSE_CLIENT} />}
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
              {`gtag('js',new Date());
gtag('config','${GA_ID}',{send_page_view:false});`}
            </Script>
          </>
        )}
        <I18nProvider>
          <ThemeProvider>
            <a href="#main-content" className="skip-link">
              Skip to content
            </a>
            <Header />
            <HeaderAd />
            <main id="main-content" tabIndex={-1}>
              {children}
            </main>
            <FooterAd />
            <Footer />
            <GoogleCMP variant="3-choices" showManageOptions />
          </ThemeProvider>
        </I18nProvider>
        <Suspense fallback={null}>
          <AnalyticsProvider />
        </Suspense>
        {process.env.VERCEL && <SpeedInsights />}
      </body>
    </html>
  );
}
