import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useWebsite } from '../../context/WebsiteContext';

const SITE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
  (typeof window !== 'undefined' ? window.location.origin : 'https://idigicampus.example');

export default function SEOHead({
  routePath = '/',
  title,
  description,
  keywords = [],
  ogType = 'website',
  ogImage = '',
  noIndex = false,
  structuredData = null,
}) {
  const { settings, getSeoForRoute } = useWebsite();
  const cmsSeo = getSeoForRoute(routePath);

  const finalTitle = title || cmsSeo?.title || `${settings.brandName} | ${settings.tagline}`;
  const finalDesc =
    description ||
    cmsSeo?.metaDescription ||
    'iDigiCampus is an all-in-one College ERP and Digital Campus Management Platform developed by NovaNectar.';
  const finalKeywords = (keywords.length ? keywords : cmsSeo?.keywords || []).join(', ');
  const canonicalUrl = `${SITE_URL.replace(/\/+$/, '')}${routePath === '/' ? '' : routePath}`;
  const gscCode =
    settings?.analytics?.gscVerificationCode ||
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GSC_VERIFICATION_CODE) ||
    '';
  const gaId =
    settings?.analytics?.gaMeasurementId ||
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GA_MEASUREMENT_ID) ||
    '';

  const baseSchemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'iDigiCampus',
      url: SITE_URL,
      founder: { '@type': 'Person', name: settings?.founder?.name || 'Avneesh Kumar' },
      creator: { '@type': 'Organization', name: settings?.founder?.developer || 'NovaNectar' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'iDigiCampus',
      url: SITE_URL,
    },
  ];

  const allSchemas = structuredData
    ? Array.isArray(structuredData)
      ? [...baseSchemas, ...structuredData]
      : [...baseSchemas, structuredData]
    : baseSchemas;

  return (
    <Helmet>
      <html lang="en" />
      <title>{finalTitle}</title>
      <meta name="description" content={finalDesc} />
      {finalKeywords && <meta name="keywords" content={finalKeywords} />}
      <link rel="canonical" href={canonicalUrl} />
      {noIndex || cmsSeo?.noIndex ? (
        <meta name="robots" content="noindex,nofollow" />
      ) : (
        <meta name="robots" content="index,follow" />
      )}

      {gscCode && <meta name="google-site-verification" content={gscCode} />}

      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={cmsSeo?.ogTitle || finalTitle} />
      <meta property="og:description" content={cmsSeo?.ogDescription || finalDesc} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content="iDigiCampus" />
      {(ogImage || cmsSeo?.ogImage) && <meta property="og:image" content={ogImage || cmsSeo?.ogImage} />}

      {/* Twitter Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDesc} />

      {/* Google Analytics 4 */}
      {gaId && (
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
      )}
      {gaId && (
        <script>{`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}</script>
      )}

      {/* Structured Data JSON-LD */}
      {allSchemas.map((schema, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
