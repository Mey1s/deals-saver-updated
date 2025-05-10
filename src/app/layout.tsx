import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./layout.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { I18nProvider } from "@/components/I18nProvider";
import "@/i18n";
import { Suspense } from "react";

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
      <body
        className={`${geistSans.variable} ${geistMono.variable}`}
        suppressHydrationWarning
      >
        <I18nProvider>
          <Suspense fallback={<div>Loading...</div>}>
            <ThemeProvider>
              <Header />
              <main>{children}</main>
              <Footer />
            </ThemeProvider>
          </Suspense>
        </I18nProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
