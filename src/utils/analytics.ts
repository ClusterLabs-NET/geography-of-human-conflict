export const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;

declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
    __GA_READY__?: boolean;
    __GA_MEASUREMENT_ID__?: string;
  }
}

const isDev = import.meta.env.DEV;

/**
 * Initializes Google Analytics 4.
 * Safely bails out if the measurement ID is missing.
 */
export const initGA = () => {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined') {
    if (isDev) console.log('[GA] Initialization skipped (missing ID or SSR)');
    return;
  }

  // Prevent duplicate initialization
  if (document.getElementById('ga-script')) {
    if (isDev) console.log('[GA] Already initialized');
    return;
  }

  const script = document.createElement('script');
  script.id = 'ga-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  
  script.onload = () => {
    if (isDev) console.log('[GA] script loaded');
  };

  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());

  // Disable automatic pageview measurement to handle it manually in the SPA
  // Add debug_mode: true for verification
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    debug_mode: true,
  });

  // Verification layer
  window.__GA_READY__ = true;
  window.__GA_MEASUREMENT_ID__ = GA_MEASUREMENT_ID;
  console.log(`[GA] initialized ${GA_MEASUREMENT_ID}`);
};

/**
 * Sends a manual pageview event to GA4.
 */
export const pageview = (path: string, title?: string) => {
  if (!GA_MEASUREMENT_ID || !window.gtag) {
    return;
  }
  
  const pageTitle = title || document.title;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: pageTitle,
    debug_mode: true,
  });

  if (isDev) console.log(`[GA] page_view sent: ${path} (${pageTitle})`);
};

/**
 * Sends a custom event to GA4.
 */
export const trackEvent = (action: string, params?: Record<string, any>) => {
  if (!GA_MEASUREMENT_ID || !window.gtag) {
    return;
  }
  window.gtag('event', action, params);
  
  if (isDev) console.log(`[GA] event sent: ${action}`, params);
};
