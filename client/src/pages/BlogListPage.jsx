import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, Clock, ArrowRight } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { apiFetch } from '../services/api';

export default function BlogListPage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', '9');
    if (selectedCat) params.set('category', selectedCat);
    if (search.trim()) params.set('q', search.trim());

    apiFetch(`/blog?${params.toString()}`)
      .then((res) => {
        setPosts(res?.data?.items || []);
        setCategories(res?.data?.categories || []);
        setPagination(res?.data?.pagination || { page: 1, pages: 1, total: 0 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedCat, search, page]);

  return (
    <MainLayout>
      <SEOHead routePath="/blog" />

      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Blog' }]} dark />
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <h1 className="text-3xl sm:text-5xl font-extrabold">iDigiCampus Journal &amp; Insights</h1>
              <p className="text-slate-300 text-base sm:text-lg">
                Deep dives on College ERP architecture, campus automation, student lifecycle management, and higher education technology.
              </p>
            </div>
            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search articles..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCat('');
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                selectedCat === '' ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setSelectedCat(cat.slug);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                  selectedCat === cat.slug
                    ? 'bg-navy-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-blue'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 rounded-2xl bg-white border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <p className="font-bold text-navy-900">No published articles match your filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <article
                  key={post._id}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-card flex flex-col justify-between hover:shadow-xl transition-shadow"
                >
                  <div>
                    {post.featuredImage ? (
                      <img
                        src={post.featuredImage}
                        alt={post.featuredImageAlt || post.title}
                        loading="lazy"
                        className="w-full h-44 object-cover"
                      />
                    ) : (
                      <div className="w-full h-36 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-5 flex items-end">
                        <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-brand-blue/25 text-blue-200 border border-brand-blue/30">
                          {post.category?.name || 'College ERP'}
                        </span>
                      </div>
                    )}
                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-3 text-xs text-brand-muted">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(post.publishedAt).toLocaleDateString()}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {post.readTimeMinutes || 5} min read
                        </span>
                      </div>
                      <h2 className="text-lg font-extrabold text-navy-900 leading-snug">
                        <Link to={`/blog/${post.slug}`} className="hover:text-brand-blue transition-colors">
                          {post.title}
                        </Link>
                      </h2>
                      <p className="text-sm text-brand-muted line-clamp-3">{post.excerpt}</p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-2">
                    <Link
                      to={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:text-brand-violet"
                    >
                      <span>Read Full Article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold ${
                    page === p ? 'bg-navy-900 text-white' : 'bg-white border border-slate-200 text-navy-900'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
