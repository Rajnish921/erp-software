import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Clock, User, Share2, ArrowLeft, ArrowRight } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { apiFetch } from '../services/api';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/blog/${slug}`)
      .then((res) => {
        setPost(res?.data?.post || null);
        setRelated(res?.data?.related || []);
      })
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="max-w-4xl mx-auto px-4 py-20 space-y-4">
          <div className="h-10 bg-slate-200 rounded-xl animate-pulse w-3/4" />
          <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
        </div>
      </MainLayout>
    );
  }

  if (!post) {
    return (
      <MainLayout>
        <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
          <h1 className="text-3xl font-extrabold text-navy-900">Article Not Found</h1>
          <Link to="/blog" className="inline-flex items-center gap-2 text-brand-blue font-semibold">
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>
        </div>
      </MainLayout>
    );
  }

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.seoTitle || post.title,
    description: post.metaDescription || post.excerpt,
    author: { '@type': 'Person', name: post.author },
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    publisher: { '@type': 'Organization', name: 'iDigiCampus' },
  };

  return (
    <MainLayout>
      <SEOHead
        routePath={`/blog/${post.slug}`}
        title={post.seoTitle || post.title}
        description={post.metaDescription || post.excerpt}
        keywords={post.tags || []}
        ogType="article"
        ogImage={post.featuredImage || ''}
        structuredData={articleSchema}
      />

      <article>
        <header className="bg-navy-950 text-white pt-12 pb-16 border-b border-white/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
            <Breadcrumbs items={[{ label: 'Blog', path: '/blog' }, { label: post.title }]} dark />
            <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-brand-blue/20 text-brand-blue border border-brand-blue/30">
              {post.category?.name || 'College ERP'}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs sm:text-sm text-slate-300">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-4 h-4 text-brand-blue" /> {post.author}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-brand-blue" /> {new Date(post.publishedAt).toLocaleDateString()}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-brand-blue" /> {post.readTimeMinutes || 5} min read
                </span>
              </div>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copied ? 'Link Copied!' : 'Share'}</span>
              </button>
            </div>
          </div>
        </header>

        <div className="py-12 bg-brand-surface">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {post.tableOfContents?.length > 0 && (
              <aside className="lg:col-span-4 order-2 lg:order-1">
                <div className="sticky top-24 bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    Table of Contents
                  </h2>
                  <ul className="space-y-2 text-sm">
                    {post.tableOfContents.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="text-brand-muted hover:text-brand-blue transition-colors block"
                        >
                          {item.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            )}

            <div className={`${post.tableOfContents?.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'} order-1 lg:order-2`}>
              <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-card">
                {post.featuredImage && (
                  <img
                    src={post.featuredImage}
                    alt={post.featuredImageAlt || post.title}
                    className="w-full h-64 object-cover rounded-2xl mb-6"
                  />
                )}
                <div
                  className="prose prose-slate max-w-none prose-headings:text-navy-900 prose-headings:font-extrabold prose-a:text-brand-blue"
                  dangerouslySetInnerHTML={{ __html: post.content }}
                />
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
              <h2 className="text-2xl font-extrabold text-navy-900 mb-6">Related Articles</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {related.map((r) => (
                  <Link
                    key={r._id}
                    to={`/blog/${r.slug}`}
                    className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card hover:border-brand-blue/50 transition-colors"
                  >
                    <span className="text-[11px] font-bold uppercase text-brand-blue">{r.category?.name}</span>
                    <h3 className="font-bold text-navy-900 mt-1">{r.title}</h3>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue mt-3">
                      Read <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </MainLayout>
  );
}
