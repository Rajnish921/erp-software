import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Loader2, ArrowLeft, ShieldCheck } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import SEOHead from '../../components/common/SEOHead';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    navigate('/admin', { replace: true });
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 bg-hero-mesh text-white flex flex-col items-center justify-center p-4">
      <SEOHead routePath="/admin/login" title="Admin Sign In | iDigiCampus" noIndex />

      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <BrandLogo dark size="lg" />
          </Link>
          <p className="text-xs text-slate-400">Website Content, Release &amp; Enquiry Administration</p>
        </div>

        <div className="glass-dark rounded-3xl p-7 sm:p-8 border border-white/15 shadow-glass space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-blue/20 text-brand-blue flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold">Admin Console Sign In</h1>
              <p className="text-xs text-slate-400">JWT &amp; RBAC Protected Portal</p>
            </div>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/30 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@idigicampus.example"
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/80 border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-blue"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/80 border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-blue"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] shadow-glow flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Signing In...' : 'Sign In to Admin Panel'}</span>
            </button>
          </form>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Audit Logged
            </span>
            <Link to="/" className="inline-flex items-center gap-1 hover:text-white">
              <ArrowLeft className="w-3.5 h-3.5" /> Public Site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
