import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollProgress from '../common/ScrollProgress';
import { apiFetch } from '../../services/api';

function detectDeviceType() {
  if (typeof window === 'undefined') return 'unknown';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export default function MainLayout({ children }) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    apiFetch('/analytics/pageview', {
      method: 'POST',
      body: JSON.stringify({
        path: location.pathname,
        referrer: typeof document !== 'undefined' ? document.referrer || '' : '',
        deviceType: detectDeviceType(),
      }),
    }).catch(() => {});
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-surface text-brand-ink">
      <ScrollProgress />
      <Navbar />
      <motion.main
        key={location.pathname}
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="flex-1"
      >
        {children}
      </motion.main>
      <Footer />
    </div>
  );
}
