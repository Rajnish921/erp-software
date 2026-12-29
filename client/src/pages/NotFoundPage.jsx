import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';

export default function NotFoundPage() {
  return (
    <MainLayout>
      <SEOHead routePath="/404" title="Page Not Found | iDigiCampus" noIndex />
      <section className="py-24 px-4 text-center max-w-2xl mx-auto space-y-5">
        <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-brand-blue/10 text-brand-blue">
          404 Error
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-navy-900">Page Not Found</h1>
        <p className="text-brand-muted text-base">
          The page you requested could not be found. Explore our College ERP modules, software download center, or book a guided demo.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF]"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/features"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-navy-900 bg-white border border-slate-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Explore Features</span>
          </Link>
        </div>
      </section>
    </MainLayout>
  );
}
