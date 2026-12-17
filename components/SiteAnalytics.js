'use client';

import { Analytics } from '@vercel/analytics/next';
import Script from 'next/script';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function SiteAnalytics() {
  const pathname = usePathname();
  const publicPage = pathname && !/^\/(studio|go|api)(\/|$)/.test(pathname);

  const lastTracked = useRef(null);
  function trackPage() {
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
    if (!publicPage || !window.umami || !["tandemhopper.de", "www.tandemhopper.de"].includes(window.location.hostname)) return;
    const url = window.location.pathname + window.location.search;
    if (lastTracked.current === url) return;
    lastTracked.current = url;
    window.umami.track();
  }
  useEffect(() => {
    if (!publicPage) lastTracked.current = null;
    else trackPage();
  }, [pathname]);

  useEffect(() => {
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
    if (!publicPage || !['tandemhopper.de', 'www.tandemhopper.de'].includes(window.location.hostname)) return;
    const send = (name, data) => {
      if (window.umami) window.umami.track(name, data);
    };
    function click(event) {
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!anchor) return;
      let target;
      try { target = new URL(anchor.href); } catch { return; }
      if (!['http:', 'https:'].includes(target.protocol)) return;
      const internal = ['tandemhopper.de', 'www.tandemhopper.de'].includes(target.hostname);
      if (internal && (target.pathname === pathname || /^\/(studio|api)(\/|$)/.test(target.pathname))) return;
      if (internal) {
        const placement = anchor.closest('.ethiopia-compass-banner') ? 'country-banner' : anchor.closest('.article-tool-grid') ? 'travel-tools' : anchor.closest('.related-stories, .country-related') ? 'related-content' : '';
        send('internal-link', {from: pathname, to: target.pathname, ...(placement ? {placement} : {})});
      } else {
        const whatsapp = ['whatsapp.com','www.whatsapp.com','wa.me','chat.whatsapp.com','api.whatsapp.com'].includes(target.hostname);
        send(whatsapp ? 'whatsapp-click' : 'external-link', {from: pathname, host: target.hostname});
      }
    }
    const seen = new Set();
    function scroll() {
      if (!/^\/(geschichten|laender)\/.+/.test(pathname) || !window.umami) return;
      const height = document.documentElement.scrollHeight;
      if (height <= window.innerHeight + 100) return;
      const depth = (window.scrollY + window.innerHeight) / height;
      for (const threshold of [50, 90]) {
        if (depth >= threshold / 100 && !seen.has(threshold)) {
          seen.add(threshold);
          send('scroll-' + threshold, {page: pathname});
        }
      }
    }
    document.addEventListener('click', click, true);
    window.addEventListener('scroll', scroll, {passive: true});
    return () => {
      document.removeEventListener('click', click, true);
      window.removeEventListener('scroll', scroll);
    };
  }, [pathname, publicPage]);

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
          onReady={trackPage}
        />
      )}
    </>
  );
}
