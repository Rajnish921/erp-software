import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, Download, Sparkles, Lock } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useWebsite } from '../../context/WebsiteContext';

export default function Navbar() {
  const { settings, navigation } = useWebsite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const headerLinks = navigation
    .filter((item) => item.location === 'header')
    .sort((a, b) => a.order - b.order);

  const announcement = settings?.announcementBar;

  return (
    <header className="sticky top-0 z-40 w-full">
      {announcement?.enabled && (
        <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-navy-950 border-b border-white/10 text-slate-200 text-xs sm:text-sm py-2 px-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
            <span className="inline-flex items-center gap-1.5 text-brand-blue font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Platform Release
            </span>
            <span className="text-slate-300">{announcement.text}</span>
            {announcement.ctaLabel && announcement.ctaLink && (
              <Link
                to={announcement.ctaLink}
                className="inline-flex items-center gap-1 font-semibold text-white hover:text-brand-blue underline underline-offset-4 transition-colors"
              >
                {announcement.ctaLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}

      <div
        className={`transition-all duration-300 ${
          scrolled
            ? 'bg-navy-950/90 backdrop-blur-xl border-b border-white/10 shadow-glass'
            : 'bg-navy-950/95 border-b border-white/5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-4">
          <Link to="/" aria-label="iDigiCampus Home" className="shrink-0">
            <BrandLogo dark size="md" />
          </Link>

          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-1">
            {headerLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-all inline-flex items-center gap-1.5 ${
                    isActive
                      ? 'text-white bg-white/10'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-brand-blue/20 text-brand-blue border border-brand-blue/30">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <Link
              to="/admin"
              title="Website Admin Panel"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Admin Panel"
            >
              <Lock className="w-4 h-4" />
            </Link>
            <Link
              to="/download"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
            >
              <Download className="w-4 h-4 text-brand-blue" />
              <span>Software</span>
            </Link>
            <Link
              to="/demo"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] hover:opacity-95 shadow-glow transition-all"
            >
              <span>Book Free Demo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-xl text-slate-200 hover:bg-white/10 transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-navy-950/98 backdrop-blur-xl border-b border-white/10 shadow-glass px-4 pt-3 pb-6"
          >
            <nav aria-label="Mobile Navigation" className="grid grid-cols-2 gap-2 mb-4">
              {headerLinks.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ${
                      isActive ? 'bg-brand-blue/20 text-white border border-brand-blue/40' : 'text-slate-300 bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-blue/25 text-brand-blue">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <Link
                to="/demo"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF]"
              >
                <span>Book a Free Demo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/download"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-white/10 border border-white/15"
              >
                <Download className="w-4 h-4 text-brand-blue" />
                <span>Download Center</span>
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-slate-300 bg-white/5 border border-white/10"
              >
                <Lock className="w-4 h-4" />
                <span>Admin</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
