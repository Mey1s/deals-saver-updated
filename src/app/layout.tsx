import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./layout.css";
import "@/styles/accessibility.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SkipToContent from "@/components/SkipToContent";
import AccessibilityManager from "@/components/AccessibilityManager";
import A11yValidator from "@/components/A11yValidator";
import AriaEnhancer from "@/components/AriaEnhancer";
import { I18nProvider } from "@/components/I18nProvider";
import { Suspense } from "react";
import { HeaderAd, FooterAd } from "@/components/ads";
import { GoogleCMP } from "@/components/consent";

// Import translations to use in metadata
import enCommon from "@/locales/en/common.json";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Use a more flexible metadata format with template
export const metadata: Metadata = {
  title: {
    template: `%s | ${enCommon.common.title}`,
    default: `${enCommon.common.title} - ${enCommon.common.tagline}`,
  },
  description: enCommon.common.discoverDiscounts,
  keywords:
    "amazon deals, discounts, shopping, affiliate products, online shopping",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Google AdSense */}
        {process.env.NODE_ENV === "production" &&
          process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID && (
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}`}
              crossOrigin="anonymous"
            />
          )}
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable}`}
        suppressHydrationWarning
      >
        <I18nProvider>
          <Suspense
            fallback={
              <div aria-live="polite" role="status">
                Loading...
              </div>
            }
          >
            <ThemeProvider>
              <AccessibilityManager />
              <AriaEnhancer />
              <SkipToContent contentId="main-content" />
              <Header />
              <HeaderAd />
              <div id="main-content" tabIndex={-1}>
                {children}
              </div>
              <FooterAd />
              <Footer />
              {/* Google CMP - Cookie Consent Management */}
              <GoogleCMP variant="3-choices" showManageOptions={true} />
              {/* A11yValidator is disabled in production mode via its internal logic */}
              {process.env.NODE_ENV !== "production" && <A11yValidator />}
            </ThemeProvider>
          </Suspense>
        </I18nProvider>
        {process.env.NODE_ENV === "production" && process.env.VERCEL && (
          <SpeedInsights />
        )}
        {/* Add accessibility polyfill for older browsers */}
        <script
          src="https://cdn.jsdelivr.net/npm/focus-visible@5.2.0/dist/focus-visible.min.js"
          defer
        ></script>
        {/* Google AdSense - only load in production with valid client ID */}
        {process.env.NODE_ENV === "production" &&
          process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID && (
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}`}
              crossOrigin="anonymous"
            />
          )}
      </body>
    </html>
  );
}
