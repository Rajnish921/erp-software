import React from 'react';
import { Link } from 'react-router-dom';
import { Linkedin, Twitter, Youtube, Github, ArrowUpRight, ShieldCheck } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useWebsite } from '../../context/WebsiteContext';

export default function Footer() {
  const { settings, navigation } = useWebsite();

  const getCol = (loc) =>
    navigation.filter((n) => n.location === loc).sort((a, b) => a.order - b.order);

  const productLinks = getCol('footer_product');
  const resourceLinks = getCol('footer_resources');
  const companyLinks = getCol('footer_company');
  const legalLinks = getCol('footer_legal');
  const socials = settings?.contact?.socialLinks || {};

  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo dark showTagline size="lg" />
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              &ldquo;{settings?.tagline || 'Transforming Campuses. Connecting Futures.'}&rdquo; An enterprise College ERP &amp; Digital Campus Management platform built for modern academic institutions.
            </p>
            <div className="text-xs text-slate-400 space-y-1 pt-1">
              <p>
                Founded by <span className="text-white font-semibold">{settings?.founder?.name || 'Avneesh Kumar'}</span>
              </p>
              <p>
                Developed by <span className="text-white font-semibold">{settings?.founder?.developer || 'NovaNectar'}</span>
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              {socials.linkedin && (
                <a
                  href={socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="iDigiCampus LinkedIn"
                  className="p-2 rounded-lg bg-white/5 hover:bg-brand-blue/20 text-slate-300 hover:text-white transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
              {socials.twitter && (
                <a
                  href={socials.twitter}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="iDigiCampus Twitter"
                  className="p-2 rounded-lg bg-white/5 hover:bg-brand-blue/20 text-slate-300 hover:text-white transition-colors"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              )}
              {socials.youtube && (
                <a
                  href={socials.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="iDigiCampus YouTube"
                  className="p-2 rounded-lg bg-white/5 hover:bg-brand-blue/20 text-slate-300 hover:text-white transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              {socials.github && (
                <a
                  href={socials.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="iDigiCampus GitHub"
                  className="p-2 rounded-lg bg-white/5 hover:bg-brand-blue/20 text-slate-300 hover:text-white transition-colors"
                >
                  <Github className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Product</h3>
            <ul className="space-y-2.5 text-sm">
              {productLinks.map((item) => (
                <li key={item.path + item.label}>
                  <Link to={item.path} className="text-slate-400 hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Resources</h3>
            <ul className="space-y-2.5 text-sm">
              {resourceLinks.map((item) => (
                <li key={item.path + item.label}>
                  <Link to={item.path} className="text-slate-400 hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm">
              {companyLinks.map((item) => (
                <li key={item.path + item.label}>
                  <Link to={item.path} className="text-slate-400 hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Legal &amp; Trust</h3>
            <ul className="space-y-2.5 text-sm">
              {legalLinks.map((item) => (
                <li key={item.path + item.label}>
                  <Link to={item.path} className="text-slate-400 hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <Link
                  to="/demo"
                  className="inline-flex items-center gap-1 text-brand-blue hover:text-white font-semibold transition-colors"
                >
                  <span>Schedule Demo</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {settings?.footerCopyrightYear || new Date().getFullYear()} iDigiCampus by NovaNectar. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-brand-blue" />
              Role-Based Access &amp; Verified Releases
            </span>
            <Link to="/solutions/college-management-software" className="hover:text-white transition-colors">
              College Management Software
            </Link>
            <Link to="/solutions/college-erp-system" className="hover:text-white transition-colors">
              College ERP System
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
