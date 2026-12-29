import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

export default function Breadcrumbs({ items = [], dark = true }) {
  const siteUrl =
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
    'https://idigicampus.example';

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      ...items.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 2,
        name: item.label,
        ...(item.path ? { item: `${siteUrl.replace(/\/+$/, '')}${item.path}` } : {}),
      })),
    ],
  };

  return (
    <>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <nav aria-label="Breadcrumb" className="mb-5">
        <ol className={`flex flex-wrap items-center gap-1.5 text-xs sm:text-sm ${dark ? 'text-slate-300' : 'text-brand-muted'}`}>
          <li>
            <Link to="/" className={`inline-flex items-center gap-1 hover:text-brand-blue transition-colors`}>
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
          </li>
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <li key={item.label} className="inline-flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                {isLast || !item.path ? (
                  <span className={`font-semibold ${dark ? 'text-white' : 'text-navy-900'}`}>{item.label}</span>
                ) : (
                  <Link to={item.path} className="hover:text-brand-blue transition-colors">
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
