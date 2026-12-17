'use client';

import { Analytics } from '@vercel/analytics/next';
import Script from 'next/script';
import { usePathname } from 'next/navigation';

export default function SiteAnalytics() {
  const pathname = usePathname();
  const publicPage = pathname && !/^\/(studio|go|api)(\/|$)/.test(pathname);

  return (
    <>
      <Analytics
        beforeSend={(event) => {
          try {
            const url = new URL(event.url);
            if (url.pathname.startsWith('/go/')) return null;
          } catch {
            // If the URL cannot be parsed, keep the analytics event unchanged.
          }

          return event;
        }}
      />
      {publicPage && (
        <Script
          id="umami-analytics"
          strategy="afterInteractive"
          src="https://cloud.umami.is/script.js"
          data-website-id="ea6d6209-ba0a-4548-b4df-fd4c753d3331"
          data-domains="tandemhopper.de,www.tandemhopper.de"
          data-auto-track="false"
        />
      )}
    </>
  );
}
