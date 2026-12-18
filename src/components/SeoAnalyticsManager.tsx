import {useEffect} from 'react';
import {useLocation} from 'react-router-dom';
import {useStore} from '../context/StoreContext';
import {trackPageView} from '../lib/analytics';

export function SeoAnalyticsManager() {
  const {settings} = useStore();
  const location = useLocation();

  const verificationCode = settings.googleSiteVerification?.trim() || '';
  const ga4Id = settings.ga4MeasurementId?.trim() || '';

  // Sync Google Search Console meta verification tag when configured
  useEffect(() => {
    const existing = document.querySelector('meta[name="google-site-verification"]');
    if (!verificationCode) {
      if (existing) existing.remove();
      return;
    }

    if (existing) {
      existing.setAttribute('content', verificationCode);
    } else {
      const meta = document.createElement('meta');
      meta.setAttribute('name', 'google-site-verification');
      meta.setAttribute('content', verificationCode);
      document.head.appendChild(meta);
    }
  }, [verificationCode]);

  // Load official Google Analytics 4 gtag.js script when a valid Measurement ID is configured
  useEffect(() => {
    if (!ga4Id || !/^G-[A-Z0-9]+$/i.test(ga4Id)) return;

    const scriptId = 'jalip-ga4-gtag';
    if (!document.getElementById(scriptId)) {
      window.dataLayer = window.dataLayer || [];
      window.gtag =
        window.gtag ||
        function gtag(...args: unknown[]) {
          window.dataLayer?.push(args);
        };

      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
      document.head.appendChild(script);

      window.gtag('js', new Date());
      window.gtag('config', ga4Id, {send_page_view: false});
    }
  }, [ga4Id]);

  // Track clean public SPA route views in GA4 (excluding private /admin pages)
  useEffect(() => {
    if (!ga4Id || !/^G-[A-Z0-9]+$/i.test(ga4Id)) return;
    if (location.pathname.startsWith('/admin')) return;

    const timer = window.setTimeout(() => {
      trackPageView(`${location.pathname}${location.search}`, document.title);
    }, 60);

    return () => window.clearTimeout(timer);
  }, [ga4Id, location.pathname, location.search]);

  return null;
}
