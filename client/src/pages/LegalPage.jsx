import React from 'react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { useWebsite } from '../context/WebsiteContext';

const LEGAL_CONFIG = {
  privacyPolicy: {
    route: '/privacy-policy',
    title: 'Privacy Policy',
    fallback: '<h2>Privacy Policy (Draft Template)</h2><p>Edit and publish your reviewed Privacy Policy from the iDigiCampus Website Admin Panel.</p>',
  },
  termsAndConditions: {
    route: '/terms-and-conditions',
    title: 'Terms & Conditions',
    fallback: '<h2>Terms & Conditions (Draft Template)</h2><p>Edit and publish your reviewed Terms & Conditions from the iDigiCampus Website Admin Panel.</p>',
  },
  cookiePolicy: {
    route: '/cookie-policy',
    title: 'Cookie Policy',
    fallback: '<h2>Cookie Policy (Draft Template)</h2><p>Edit and publish your reviewed Cookie Policy from the iDigiCampus Website Admin Panel.</p>',
  },
  refundPolicy: {
    route: '/refund-policy',
    title: 'Refund Policy',
    fallback: '<h2>Refund Policy (Draft Template)</h2><p>Edit and publish your reviewed Refund Policy from the iDigiCampus Website Admin Panel.</p>',
  },
  dataProtection: {
    route: '/data-protection',
    title: 'Data Protection Policy',
    fallback: '<h2>Data Protection Policy (Draft Template)</h2><p>Edit and publish your reviewed Data Protection Policy from the iDigiCampus Website Admin Panel.</p>',
  },
  softwareLicense: {
    route: '/software-license',
    title: 'Software License Agreement',
    fallback: '<h2>Software License Agreement (Draft Template)</h2><p>Edit and publish your reviewed Software License from the iDigiCampus Website Admin Panel.</p>',
  },
};

export default function LegalPage({ docKey }) {
  const { settings } = useWebsite();
  const cfg = LEGAL_CONFIG[docKey] || LEGAL_CONFIG.privacyPolicy;
  const htmlContent = settings?.legalPages?.[docKey] || cfg.fallback;

  return (
    <MainLayout>
      <SEOHead
        routePath={cfg.route}
        title={`${cfg.title} | iDigiCampus`}
        description={`${cfg.title} for iDigiCampus College ERP & Digital Campus Management Platform.`}
      />

      <section className="bg-navy-950 text-white pt-12 pb-14 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: cfg.title }]} dark />
          <h1 className="text-3xl sm:text-4xl font-extrabold">{cfg.title}</h1>
          <p className="text-xs text-slate-400 mt-2">
            Editable legal document managed in iDigiCampus Website Settings. Please ensure legal review before final production publication.
          </p>
        </div>
      </section>

      <section className="py-12 bg-brand-surface">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-card prose prose-slate max-w-none prose-headings:text-navy-900"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </div>
      </section>
    </MainLayout>
  );
}
