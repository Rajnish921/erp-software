import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Globe,
  Navigation as NavIcon,
  Layers,
  CreditCard,
  Download,
  CalendarCheck,
  Mail,
  FileText,
  BookOpen,
  HelpCircle,
  MessageSquareQuote,
  Image as ImageIcon,
  Search,
  Users,
  BarChart3,
  LifeBuoy,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import SEOHead from '../../components/common/SEOHead';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../services/api';
import AdminWebsiteSettingsSection from './AdminWebsiteSettingsSection';
import AdminReleasesSection from './AdminReleasesSection';
import AdminCrudSection from './AdminCrudSection';
import { AdminMediaSection, AdminUsersRolesSection } from './AdminMediaAndUsersSection';

const MENU_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard.view' },
  { key: 'website', label: 'Website & Home CMS', icon: Globe, perm: 'website.manage' },
  { key: 'navigation', label: 'Navigation', icon: NavIcon, perm: 'navigation.manage' },
  { key: 'features', label: 'Features (25)', icon: Layers, perm: 'features.manage' },
  { key: 'pricing', label: 'Pricing Plans', icon: CreditCard, perm: 'pricing.manage' },
  { key: 'releases', label: 'Software Releases', icon: Download, perm: 'releases.manage' },
  { key: 'demo', label: 'Demo Enquiries', icon: CalendarCheck, perm: 'enquiries.manage' },
  { key: 'contact', label: 'Contact Enquiries', icon: Mail, perm: 'enquiries.manage' },
  { key: 'blog', label: 'Blog Articles', icon: FileText, perm: 'blog.manage' },
  { key: 'blogCategories', label: 'Blog Categories', icon: Layers, perm: 'blog.manage' },
  { key: 'resources', label: 'Resources', icon: BookOpen, perm: 'resources.manage' },
  { key: 'faqs', label: 'FAQs', icon: HelpCircle, perm: 'faq.manage' },
  { key: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote, perm: 'testimonials.manage' },
  { key: 'media', label: 'Media Library', icon: ImageIcon, perm: 'media.manage' },
  { key: 'seo', label: 'SEO Settings', icon: Search, perm: 'seo.manage' },
  { key: 'support', label: 'Support Tickets', icon: LifeBuoy, perm: 'support.manage' },
  { key: 'users', label: 'Users & Roles', icon: Users, perm: 'users.manage' },
  { key: 'analytics', label: 'Analytics & Audit Logs', icon: BarChart3, perm: 'analytics.view' },
];

const CRUD_CONFIGS = {
  navigation: {
    title: 'Navigation Management',
    subtitle: 'Control header and footer links across the public website.',
    singular: 'Navigation Link',
    endpoint: '/admin/navigation',
    columns: [
      { key: 'label', label: 'Label' },
      { key: 'path', label: 'Path' },
      { key: 'location', label: 'Location' },
      { key: 'order', label: 'Order' },
    ],
    fields: [
      { name: 'label', label: 'Link Label *', required: true },
      { name: 'path', label: 'Route Path *', required: true },
      {
        name: 'location',
        label: 'Location',
        type: 'select',
        defaultValue: 'header',
        options: ['header', 'footer_product', 'footer_resources', 'footer_company', 'footer_legal'],
      },
      { name: 'order', label: 'Sort Order', type: 'number', defaultValue: 1 },
      { name: 'badge', label: 'Optional Badge' },
      { name: 'isVisible', label: 'Visible on Public Site', type: 'checkbox', defaultValue: true },
    ],
  },
  features: {
    title: 'ERP Features & Modules',
    subtitle: 'Manage the 25 integrated iDigiCampus modules.',
    singular: 'ERP Feature',
    endpoint: '/admin/features',
    columns: [
      { key: 'number', label: '#' },
      { key: 'title', label: 'Title' },
      { key: 'category', label: 'Category' },
      { key: 'isActive', label: 'Active' },
    ],
    fields: [
      { name: 'number', label: 'Module Number *', type: 'number', required: true },
      { name: 'title', label: 'Title *', required: true },
      { name: 'slug', label: 'Slug *', required: true },
      { name: 'category', label: 'Category *', required: true },
      { name: 'icon', label: 'Lucide Icon Name', defaultValue: 'Layers' },
      { name: 'shortDescription', label: 'Short Description *', type: 'textarea', required: true },
      { name: 'description', label: 'Full Description *', type: 'textarea', rows: 4, required: true },
      { name: 'benefits', label: 'Key Benefits (comma separated)', type: 'array' },
      { name: 'highlights', label: 'Highlights (comma separated)', type: 'array' },
      { name: 'isFeatured', label: 'Featured on Home', type: 'checkbox', defaultValue: false },
      { name: 'isActive', label: 'Active', type: 'checkbox', defaultValue: true },
    ],
  },
  pricing: {
    title: 'Pricing Plans Management',
    subtitle: 'Configure sample commercial plans and comparison specs.',
    singular: 'Pricing Plan',
    endpoint: '/admin/pricing',
    columns: [
      { key: 'name', label: 'Plan Name' },
      { key: 'priceDisplayMonthly', label: 'Monthly' },
      { key: 'priceDisplayYearly', label: 'Yearly' },
      { key: 'isPopular', label: 'Popular' },
    ],
    fields: [
      { name: 'name', label: 'Plan Name *', required: true },
      { name: 'slug', label: 'Slug *', required: true },
      { name: 'tagline', label: 'Tagline' },
      { name: 'priceDisplayMonthly', label: 'Monthly Display (e.g. ₹9,999)' },
      { name: 'priceDisplayYearly', label: 'Yearly Display (e.g. ₹7,999)' },
      { name: 'features', label: 'Included Features (comma separated)', type: 'array' },
      { name: 'ctaLabel', label: 'CTA Label', defaultValue: 'Request Quotation' },
      { name: 'isSamplePricing', label: 'Mark as Sample Pricing', type: 'checkbox', defaultValue: true },
      { name: 'isPopular', label: 'Highlight as Popular', type: 'checkbox', defaultValue: false },
      { name: 'isActive', label: 'Active', type: 'checkbox', defaultValue: true },
    ],
  },
  demo: {
    title: 'Demo Enquiries',
    subtitle: 'Review institutional demo requests submitted from /demo.',
    singular: 'Demo Request',
    endpoint: '/admin/enquiries/demo',
    allowCreate: false,
    detailSummaryFields: [
      { key: 'fullName', label: 'Contact Name' },
      { key: 'collegeName', label: 'Institution' },
      { key: 'officialEmail', label: 'Official Email' },
      { key: 'phoneNumber', label: 'Phone' },
      { key: 'institutionType', label: 'Institution Type' },
      { key: 'location', label: 'Location' },
      { key: 'studentCount', label: 'Students' },
      { key: 'teacherCount', label: 'Teachers' },
      { key: 'interestedModules', label: 'Interested Modules', fullWidth: true },
      { key: 'additionalRequirements', label: 'Additional Requirements', fullWidth: true },
    ],
    columns: [
      { key: 'collegeName', label: 'Institution' },
      { key: 'fullName', label: 'Contact' },
      { key: 'officialEmail', label: 'Email' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        options: ['new', 'contacted', 'scheduled', 'completed', 'archived'],
      },
      { name: 'adminNotes', label: 'Admin Follow-Up Notes', type: 'textarea', rows: 4 },
    ],
  },
  contact: {
    title: 'Contact Enquiries',
    subtitle: 'Review business, sales, support, and partnership messages.',
    singular: 'Contact Enquiry',
    endpoint: '/admin/enquiries/contact',
    allowCreate: false,
    detailSummaryFields: [
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'organization', label: 'Organization' },
      { key: 'enquiryType', label: 'Department' },
      { key: 'subject', label: 'Subject' },
      { key: 'message', label: 'Message', fullWidth: true },
    ],
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'enquiryType', label: 'Department' },
      { key: 'subject', label: 'Subject' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        options: ['new', 'in_progress', 'resolved', 'archived'],
      },
      { name: 'adminNotes', label: 'Admin Notes', type: 'textarea', rows: 4 },
    ],
  },
  blog: {
    title: 'Blog Management',
    subtitle: 'Publish SEO-optimized higher education and ERP articles.',
    singular: 'Blog Article',
    endpoint: '/admin/blog',
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'slug', label: 'Slug' },
      { key: 'views', label: 'Views' },
      { key: 'isPublished', label: 'Published' },
    ],
    fields: [
      { name: 'title', label: 'Article Title *', required: true },
      { name: 'slug', label: 'URL Slug *', required: true },
      { name: 'category', label: 'Category *', type: 'select', optionsEndpoint: '/admin/blog/categories', required: true },
      { name: 'seoTitle', label: 'SEO Title *', required: true },
      { name: 'metaDescription', label: 'Meta Description *', type: 'textarea', required: true },
      { name: 'excerpt', label: 'Excerpt *', type: 'textarea', required: true },
      { name: 'content', label: 'HTML Content *', type: 'textarea', rows: 6, required: true },
      { name: 'author', label: 'Author', defaultValue: 'iDigiCampus Editorial Team' },
      { name: 'featuredImage', label: 'Featured Image URL' },
      { name: 'tags', label: 'Tags (comma separated)', type: 'array' },
      { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
    ],
  },
  blogCategories: {
    title: 'Blog Categories',
    subtitle: 'Manage SEO blog categories.',
    singular: 'Blog Category',
    endpoint: '/admin/blog/categories',
    columns: [
      { key: 'name', label: 'Category Name' },
      { key: 'slug', label: 'Slug' },
      { key: 'order', label: 'Order' },
    ],
    fields: [
      { name: 'name', label: 'Category Name *', required: true },
      { name: 'slug', label: 'Slug *', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'order', label: 'Sort Order', type: 'number', defaultValue: 1 },
    ],
  },
  resources: {
    title: 'Resource Center Management',
    subtitle: 'Manage ERP guides, tutorials, documentation, and manuals.',
    singular: 'Resource',
    endpoint: '/admin/resources',
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'type', label: 'Type' },
      { key: 'category', label: 'Category' },
      { key: 'isPublished', label: 'Published' },
    ],
    fields: [
      { name: 'title', label: 'Title *', required: true },
      { name: 'slug', label: 'Slug *', required: true },
      {
        name: 'type',
        label: 'Resource Type',
        type: 'select',
        defaultValue: 'erp_guide',
        options: ['erp_guide', 'tutorial', 'documentation', 'user_manual', 'video_tutorial', 'product_update', 'downloadable_guide'],
      },
      { name: 'category', label: 'Category', defaultValue: 'College ERP' },
      { name: 'summary', label: 'Summary *', type: 'textarea', required: true },
      { name: 'content', label: 'Full Guide Content', type: 'textarea', rows: 5 },
      { name: 'externalOrFileUrl', label: 'Download / External URL' },
      { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
    ],
  },
  faqs: {
    title: 'FAQ Management',
    subtitle: 'Control questions displayed across Home, Pricing, Download, and Support.',
    singular: 'FAQ',
    endpoint: '/admin/faqs',
    columns: [
      { key: 'question', label: 'Question' },
      { key: 'category', label: 'Category' },
      { key: 'order', label: 'Order' },
      { key: 'isPublished', label: 'Published' },
    ],
    fields: [
      { name: 'question', label: 'Question *', required: true },
      { name: 'answer', label: 'Answer *', type: 'textarea', rows: 4, required: true },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        defaultValue: 'general',
        options: ['general', 'pricing', 'download', 'security', 'implementation', 'support'],
      },
      { name: 'pageScope', label: 'Page Scopes (comma separated: home, pricing, download, support)', type: 'array', defaultValue: 'home, support' },
      { name: 'order', label: 'Order', type: 'number', defaultValue: 1 },
      { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
    ],
  },
  testimonials: {
    title: 'Testimonials Management',
    subtitle: 'Replace sample testimonials with verified institutional feedback.',
    singular: 'Testimonial',
    endpoint: '/admin/testimonials',
    columns: [
      { key: 'authorName', label: 'Author' },
      { key: 'institutionName', label: 'Institution' },
      { key: 'isSample', label: 'Sample Flag' },
      { key: 'isPublished', label: 'Published' },
    ],
    fields: [
      { name: 'authorName', label: 'Author Name *', required: true },
      { name: 'designation', label: 'Designation *', required: true },
      { name: 'institutionName', label: 'Institution *', required: true },
      { name: 'quote', label: 'Quote *', type: 'textarea', rows: 3, required: true },
      { name: 'isSample', label: 'Mark as Sample Content', type: 'checkbox', defaultValue: false },
      { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
    ],
  },
  seo: {
    title: 'SEO Settings Management',
    subtitle: 'Customize per-route titles, meta descriptions, keywords, and indexing rules.',
    singular: 'SEO Route',
    endpoint: '/admin/seo',
    columns: [
      { key: 'routePath', label: 'Route' },
      { key: 'title', label: 'SEO Title' },
      { key: 'noIndex', label: 'NoIndex' },
    ],
    fields: [
      { name: 'routePath', label: 'Route Path (e.g. /features) *', required: true },
      { name: 'title', label: 'SEO Title *', required: true },
      { name: 'metaDescription', label: 'Meta Description *', type: 'textarea', required: true },
      { name: 'keywords', label: 'Target Keywords (comma separated)', type: 'array' },
      { name: 'noIndex', label: 'Set noindex,nofollow', type: 'checkbox', defaultValue: false },
    ],
  },
  support: {
    title: 'Support Tickets',
    subtitle: 'Respond to and update institutional support tickets.',
    singular: 'Support Ticket',
    endpoint: '/admin/support/tickets',
    allowCreate: false,
    detailSummaryFields: [
      { key: 'ticketNumber', label: 'Ticket Number' },
      { key: 'name', label: 'Submitted By' },
      { key: 'email', label: 'Email' },
      { key: 'institutionName', label: 'Institution' },
      { key: 'category', label: 'Category' },
      { key: 'priority', label: 'Priority' },
      { key: 'subject', label: 'Subject', fullWidth: true },
      { key: 'description', label: 'Issue Description', fullWidth: true },
    ],
    columns: [
      { key: 'ticketNumber', label: 'Ticket #' },
      { key: 'subject', label: 'Subject' },
      { key: 'priority', label: 'Priority' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        options: ['open', 'in_progress', 'awaiting_response', 'resolved', 'closed'],
      },
      { name: 'resolutionNotes', label: 'Resolution / Public Status Notes', type: 'textarea', rows: 4 },
    ],
  },
};

export default function AdminDashboardPage() {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      apiFetch('/admin/dashboard')
        .then((res) => setOverview(res.data))
        .catch(() => {});
    } else if (activeTab === 'analytics') {
      apiFetch('/admin/analytics')
        .then((res) => setAnalyticsData(res.data))
        .catch(() => {});
    }
  }, [activeTab]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const visibleMenu = MENU_ITEMS.filter((item) => hasPermission(item.perm));

  return (
    <div className="min-h-screen bg-brand-surface flex flex-col lg:flex-row">
      <SEOHead routePath="/admin" title="Website Admin Panel | iDigiCampus" noIndex />

      {/* Mobile Topbar */}
      <div className="lg:hidden bg-navy-950 text-white px-4 py-3 flex items-center justify-between border-b border-white/10">
        <BrandLogo dark size="sm" />
        <button
          type="button"
          onClick={() => setSidebarOpen((p) => !p)}
          className="p-2 rounded-lg bg-white/10"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'block' : 'hidden'
        } lg:block w-full lg:w-64 bg-navy-950 text-slate-300 shrink-0 border-r border-white/10 flex flex-col`}
      >
        <div className="hidden lg:flex items-center justify-between p-5 border-b border-white/10">
          <BrandLogo dark size="sm" />
        </div>

        <div className="p-4 border-b border-white/10 text-xs">
          <p className="font-bold text-white truncate">{user?.name}</p>
          <p className="text-slate-400 truncate">{user?.role?.name || 'Admin'}</p>
        </div>

        <nav className="p-3 space-y-1 flex-1 overflow-y-auto max-h-[calc(100vh-190px)]">
          {visibleMenu.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#397BFF] to-[#7955FF] text-white shadow'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1.5">
          <Link
            to="/"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Public Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/15"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">Admin Dashboard Overview</h1>
              <p className="text-sm text-brand-muted">Live metrics directly from MongoDB collections.</p>
            </div>

            {overview ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {[
                    { label: 'Website Visitors', value: overview.metrics.totalVisitors },
                    { label: 'Software Downloads', value: overview.metrics.totalDownloads },
                    { label: 'Demo Enquiries', value: overview.metrics.demoEnquiries },
                    { label: 'Contact Enquiries', value: overview.metrics.contactEnquiries },
                    { label: 'Published Releases', value: overview.metrics.activeSoftwareVersions },
                    { label: 'Published Blogs', value: overview.metrics.blogStats.published },
                  ].map((m) => (
                    <div key={m.label} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card">
                      <p className="text-xs text-brand-muted">{m.label}</p>
                      <p className="text-2xl font-extrabold text-navy-900 mt-1">{m.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-3">
                    <h2 className="font-bold text-navy-900">Recent Demo Requests</h2>
                    {overview.recentDemos?.length ? (
                      <div className="space-y-2 text-xs">
                        {overview.recentDemos.map((d) => (
                          <div key={d._id} className="p-3 rounded-xl bg-brand-surface flex items-center justify-between">
                            <div>
                              <p className="font-bold text-navy-900">{d.collegeName}</p>
                              <p className="text-brand-muted">{d.fullName} &bull; {d.officialEmail}</p>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-brand-blue/15 text-brand-blue font-bold uppercase">
                              {d.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-brand-muted">No demo enquiries yet.</p>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-3">
                    <h2 className="font-bold text-navy-900">Recent Admin Activities (Audit Log)</h2>
                    {overview.recentActivities?.length ? (
                      <div className="space-y-2 text-xs">
                        {overview.recentActivities.slice(0, 6).map((act) => (
                          <div key={act._id} className="p-2.5 rounded-xl bg-brand-surface flex items-center justify-between gap-2">
                            <span className="text-navy-900 truncate">{act.summary}</span>
                            <span className="text-[11px] text-brand-muted shrink-0">
                              {new Date(act.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-brand-muted">No audit events recorded yet.</p>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-8 bg-white rounded-2xl border border-slate-200 text-sm text-brand-muted">
                Loading dashboard metrics...
              </div>
            )}
          </div>
        )}

        {activeTab === 'website' && <AdminWebsiteSettingsSection />}
        {activeTab === 'releases' && <AdminReleasesSection />}
        {activeTab === 'media' && <AdminMediaSection />}
        {activeTab === 'users' && <AdminUsersRolesSection />}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-navy-900">Analytics &amp; Audit Logs</h2>
              <p className="text-sm text-brand-muted">Page traffic, download platforms, device breakdown, and system audit trail.</p>
            </div>
            {analyticsData ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-3">
                  <h3 className="font-bold text-navy-900">Top Visited Routes</h3>
                  <div className="space-y-2 text-xs">
                    {(analyticsData.topPages || []).map((p) => (
                      <div key={p._id} className="flex justify-between p-2 rounded-lg bg-brand-surface">
                        <span className="font-mono">{p._id}</span>
                        <strong>{p.views} views</strong>
                      </div>
                    ))}
                    {!analyticsData.topPages?.length && <p className="text-brand-muted">No page views recorded yet.</p>}
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-3">
                  <h3 className="font-bold text-navy-900">Audit Trail</h3>
                  <div className="space-y-2 text-xs max-h-80 overflow-y-auto">
                    {(analyticsData.auditLogs || []).map((log) => (
                      <div key={log._id} className="p-2.5 rounded-lg bg-brand-surface border border-slate-100">
                        <p className="font-semibold text-navy-900">{log.summary}</p>
                        <p className="text-[11px] text-brand-muted">
                          {log.actorEmail} &bull; {log.action} &bull; {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 bg-white rounded-2xl border border-slate-200 text-sm text-brand-muted">Loading analytics...</div>
            )}
          </div>
        )}

        {CRUD_CONFIGS[activeTab] && <AdminCrudSection config={CRUD_CONFIGS[activeTab]} />}
      </main>
    </div>
  );
}
