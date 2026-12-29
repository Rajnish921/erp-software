import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Monitor,
  Smartphone,
  Globe,
  ShieldCheck,
  CheckCircle2,
  Clock,
  FileText,
  History,
  LifeBuoy,
  ArrowRight,
  Copy,
  Check,
} from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Accordion from '../components/common/Accordion';
import { apiFetch } from '../services/api';

const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || '/api/v1';

export default function DownloadPage() {
  const [latestByPlatform, setLatestByPlatform] = useState({
    windows: null,
    android: null,
    ios: null,
    web: null,
  });
  const [history, setHistory] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    Promise.all([
      apiFetch('/downloads/releases').catch(() => ({ data: { latestByPlatform: {}, history: [] } })),
      apiFetch('/faqs?category=download').catch(() => ({ data: [] })),
    ]).then(([relRes, faqRes]) => {
      if (relRes?.data?.latestByPlatform) setLatestByPlatform(relRes.data.latestByPlatform);
      if (Array.isArray(relRes?.data?.history)) setHistory(relRes.data.history);
      if (Array.isArray(faqRes?.data)) setFaqs(faqRes.data);
      setLoading(false);
    });
  }, []);

  const handleDownload = async (release) => {
    if (!release) return;
    if (release.storedFileName || release.hasDirectFile) {
      window.location.href = `${API_BASE}/downloads/releases/${release._id}/file`;
      return;
    }
    try {
      const res = await apiFetch(`/downloads/releases/${release._id}/file`);
      if (res?.redirectUrl) {
        window.open(res.redirectUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (_err) {
      // handled gracefully
    }
  };

  const copyChecksum = (id, checksum) => {
    if (!checksum || typeof navigator === 'undefined') return;
    navigator.clipboard.writeText(checksum);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const win = latestByPlatform.windows;
  const android = latestByPlatform.android;
  const ios = latestByPlatform.ios;
  const web = latestByPlatform.web;

  return (
    <MainLayout>
      <SEOHead
        routePath="/download"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'iDigiCampus Software Suite',
          operatingSystem: 'Windows, Android, iOS, Web',
          applicationCategory: 'EducationalApplication',
        }}
      />

      {/* 1. Download Hero */}
      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Software Download Center' }]} dark />
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-brand-blue/20 text-brand-blue border border-brand-blue/30">
              <ShieldCheck className="w-4 h-4" /> Verified Official Distribution Center
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">
              Download iDigiCampus Desktop &amp; Mobile Software
            </h1>
            <p className="text-slate-300 text-base sm:text-lg">
              Every installer and application link published here is cryptographically checksum-verified and managed directly by the iDigiCampus release team.
            </p>
          </div>
        </div>
      </section>

      {/* 2, 3, 4, 5 Platform Distribution Cards */}
      <section className="py-16 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-64 rounded-3xl bg-white border border-slate-200 animate-pulse p-8" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Windows Desktop Software Card */}
              <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-card flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#397BFF] to-[#7955FF] text-white flex items-center justify-center">
                        <Monitor className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-extrabold text-navy-900">iDigiCampus for Windows</h2>
                        <p className="text-xs text-brand-muted">Windows Desktop Client (.exe Installer)</p>
                      </div>
                    </div>
                    {win ? (
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">
                        Verified v{win.version}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                        <Clock className="w-3.5 h-3.5" /> Coming Soon
                      </span>
                    )}
                  </div>

                  {win ? (
                    <div className="grid grid-cols-2 gap-3 text-xs bg-brand-surface p-4 rounded-2xl border border-slate-200/70">
                      <div>
                        <span className="text-brand-muted block">Version</span>
                        <span className="font-bold text-navy-900">{win.version}</span>
                      </div>
                      <div>
                        <span className="text-brand-muted block">Release Date</span>
                        <span className="font-bold text-navy-900">
                          {new Date(win.releaseDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-brand-muted block">File Size</span>
                        <span className="font-bold text-navy-900">{win.fileSize || 'Verified Package'}</span>
                      </div>
                      <div>
                        <span className="text-brand-muted block">Supported Windows</span>
                        <span className="font-bold text-navy-900">{win.supportedOsVersions || 'Windows 10 / 11'}</span>
                      </div>
                      {win.checksum && (
                        <div className="col-span-2 pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-[11px] text-slate-600">
                            SHA-256: {win.checksum}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyChecksum(win._id, win.checksum)}
                            className="text-brand-blue hover:text-navy-900 shrink-0"
                            title="Copy SHA-256 checksum"
                          >
                            {copiedId === win._id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-brand-surface p-4 rounded-2xl border border-slate-200/80 text-sm text-slate-600 space-y-2">
                      <p className="font-semibold text-navy-900">Official Windows Installer Pending Publication</p>
                      <p className="text-xs leading-relaxed">
                        No unverified installer binaries are listed here. Once our signed Windows `.exe` package passes verification and is published in the Release Manager, the direct download button and SHA-256 checksum will appear automatically.
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-6 flex flex-wrap gap-3">
                  {win ? (
                    <button
                      type="button"
                      onClick={() => handleDownload(win)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] shadow-glow"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download .exe Installer</span>
                    </button>
                  ) : (
                    <Link
                      to="/contact?type=software_access"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800"
                    >
                      <span>Request Early Access</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                  <a
                    href="#installation-guide"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200"
                  >
                    <span>Installation Guide</span>
                  </a>
                </div>
              </div>

              {/* Android Application Card */}
              <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-card flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                        <Smartphone className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-extrabold text-navy-900">iDigiCampus for Android</h2>
                        <p className="text-xs text-brand-muted">Google Play Store &amp; Verified APK Channel</p>
                      </div>
                    </div>
                    {android ? (
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">
                        Verified v{android.version}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                        <Clock className="w-3.5 h-3.5" /> Coming Soon
                      </span>
                    )}
                  </div>

                  {android ? (
                    <div className="bg-brand-surface p-4 rounded-2xl border border-slate-200/70 text-xs space-y-1.5">
                      <p><span className="text-brand-muted">Release:</span> <strong className="text-navy-900">{android.releaseName}</strong></p>
                      <p><span className="text-brand-muted">Compatibility:</span> <strong className="text-navy-900">{android.supportedOsVersions || 'Android'}</strong></p>
                      {android.checksum && <p className="font-mono text-[11px] truncate">SHA-256: {android.checksum}</p>}
                    </div>
                  ) : (
                    <div className="bg-brand-surface p-4 rounded-2xl border border-slate-200/80 text-sm text-slate-600">
                      <p className="font-semibold text-navy-900">Android Distribution Channel</p>
                      <p className="text-xs mt-1 leading-relaxed">
                        Google Play Store listing and verified signed APK downloads are enabled strictly upon official release verification. Request institutional mobile pilot access below.
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-6 flex flex-wrap gap-3">
                  {android ? (
                    <button
                      type="button"
                      onClick={() => handleDownload(android)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700"
                    >
                      <Download className="w-4 h-4" />
                      <span>{android.distributionType === 'store_link' ? 'Open Google Play' : 'Download Verified APK'}</span>
                    </button>
                  ) : (
                    <Link
                      to="/contact?type=software_access"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800"
                    >
                      <span>Request Android Pilot Access</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>

              {/* iOS Application Card */}
              <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-card flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
                        <Smartphone className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-extrabold text-navy-900">iDigiCampus for iOS</h2>
                        <p className="text-xs text-brand-muted">Apple App Store Distribution</p>
                      </div>
                    </div>
                    {ios ? (
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">
                        Verified v{ios.version}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                        <Clock className="w-3.5 h-3.5" /> Coming Soon
                      </span>
                    )}
                  </div>
                  <div className="bg-brand-surface p-4 rounded-2xl border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
                    {ios
                      ? `${ios.releaseName} — ${ios.supportedOsVersions || 'iOS / iPadOS'}`
                      : 'The official Apple App Store button appears automatically once our iOS build is verified and published in the Release Management Console.'}
                  </div>
                </div>
                <div className="pt-6">
                  {ios ? (
                    <button
                      type="button"
                      onClick={() => handleDownload(ios)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-navy-900"
                    >
                      <span>View on App Store</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <Link
                      to="/contact?type=software_access"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200"
                    >
                      <span>Notify Me on iOS Launch</span>
                    </Link>
                  )}
                </div>
              </div>

              {/* Web Application Access Card */}
              <div className="bg-navy-950 text-white rounded-3xl p-7 sm:p-8 border border-white/10 shadow-glass flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-brand-blue/20 text-brand-blue flex items-center justify-center">
                        <Globe className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-extrabold">Web Application Access</h2>
                        <p className="text-xs text-slate-400">Zero-Install Cloud Browser Portal</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-brand-blue/20 text-brand-blue border border-brand-blue/30">
                      Live Demo Ready
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Access all 15 campus role panels directly in any modern browser across Windows, macOS, Linux, tablets, and mobile devices.
                  </p>
                </div>
                <div className="pt-6 flex flex-wrap gap-3">
                  {web ? (
                    <button
                      type="button"
                      onClick={() => handleDownload(web)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF]"
                    >
                      <span>Launch Institutional Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <Link
                      to="/demo"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF]"
                    >
                      <span>Request Campus Portal Access</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6, 7, 8 System Requirements, Installation Guide & Setup Guide */}
      <section id="installation-guide" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="rounded-2xl p-6 bg-brand-surface border border-slate-200/80 space-y-3">
            <h2 className="text-lg font-extrabold text-navy-900">Recommended Environment</h2>
            <p className="text-xs text-brand-muted">Baseline guidance for institutional client terminals (exact build requirements appear on each verified release).</p>
            <ul className="space-y-2 text-sm text-slate-700 pt-2">
              <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" /><span><strong>Web Portal:</strong> Modern Chromium, Firefox, Safari, or Edge</span></li>
              <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" /><span><strong>Desktop Client:</strong> 64-bit Windows OS, stable institutional broadband</span></li>
              <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" /><span><strong>Security:</strong> Verify SHA-256 checksum prior to campus rollout</span></li>
            </ul>
          </div>

          <div className="rounded-2xl p-6 bg-brand-surface border border-slate-200/80 space-y-3">
            <h2 className="text-lg font-extrabold text-navy-900">Installation Guide</h2>
            <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside pt-1">
              <li>Select your verified platform release from the Download Center above.</li>
              <li>Compare the downloaded package SHA-256 hash with the published checksum.</li>
              <li>Run the installer with institutional IT privileges on target workstations.</li>
              <li>Enter your campus tenant URL and administrator credentials to sync.</li>
            </ol>
          </div>

          <div className="rounded-2xl p-6 bg-brand-surface border border-slate-200/80 space-y-3">
            <h2 className="text-lg font-extrabold text-navy-900">Initial Campus Setup Guide</h2>
            <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside pt-1">
              <li>Sign in as Super Admin and configure academic session &amp; programs.</li>
              <li>Define department hierarchy and assign 15 RBAC panel roles.</li>
              <li>Import student and faculty rosters using structured templates.</li>
              <li>Configure fee heads, notification channels, and exam grading rules.</li>
            </ol>
          </div>
        </div>
      </section>

      {/* 9 & 10 Release Notes & Version History */}
      <section className="py-16 bg-brand-surface">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-brand-blue" />
            <h2 className="text-2xl font-extrabold text-navy-900">Release Notes &amp; Version History</h2>
          </div>

          {history.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-2">
              <FileText className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="font-bold text-navy-900">No Publicly Verified Releases Published Yet</p>
              <p className="text-sm text-brand-muted max-w-xl mx-auto">
                To uphold distribution integrity, version history entries only appear after an administrator uploads, verifies, and publishes an official release in the Website Admin Panel.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((rel) => (
                <div key={rel._id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded bg-navy-900 text-white">{rel.platform}</span>
                      <span className="font-bold text-navy-900">v{rel.version} — {rel.releaseName}</span>
                      {rel.isLatest && <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700">Latest</span>}
                    </div>
                    <p className="text-xs text-brand-muted">
                      Released {new Date(rel.releaseDate).toLocaleDateString()} {rel.fileSize ? `• ${rel.fileSize}` : ''} • {rel.downloadCount} downloads
                    </p>
                    {rel.releaseNotes && <p className="text-sm text-slate-700 pt-1">{rel.releaseNotes}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownload(rel)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-brand-blue hover:opacity-90 shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 11 & 12 Download FAQs & Technical Support */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div>
            <h2 className="text-2xl font-extrabold text-navy-900 mb-6 text-center">Download &amp; Installation FAQs</h2>
            <Accordion items={faqs} />
          </div>

          <div className="rounded-2xl p-6 sm:p-8 bg-navy-950 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <LifeBuoy className="w-9 h-9 text-brand-blue shrink-0" />
              <div>
                <h3 className="font-bold text-lg">Need Installation or Deployment Assistance?</h3>
                <p className="text-sm text-slate-300">Open a support ticket or browse our troubleshooting knowledge base.</p>
              </div>
            </div>
            <Link
              to="/support"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] shrink-0"
            >
              <span>Visit Support Center</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
