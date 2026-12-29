const Blog = require('../models/Blog');
const SEOSetting = require('../models/SEOSetting');
const env = require('../config/env');

const STATIC_ROUTES = [
  '/',
  '/product',
  '/features',
  '/user-panels',
  '/download',
  '/pricing',
  '/demo',
  '/about',
  '/contact',
  '/resources',
  '/blog',
  '/support',
  '/solutions/college-management-software',
  '/solutions/college-erp-system',
  '/solutions/student-management-system',
  '/solutions/college-fee-management-software',
  '/solutions/college-attendance-management-system',
  '/privacy-policy',
  '/terms-and-conditions',
  '/cookie-policy',
  '/refund-policy',
  '/data-protection',
  '/software-license',
];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function generateSitemapXml(baseUrl) {
  const root = (baseUrl || env.siteUrl).replace(/\/+$/, '');
  const [blogs, seoRoutes] = await Promise.all([
    Blog.find({ isPublished: true }).select('slug updatedAt').lean(),
    SEOSetting.find({ noIndex: true }).select('routePath').lean(),
  ]);

  const noIndexSet = new Set(seoRoutes.map((item) => item.routePath));
  const urls = [];

  for (const route of STATIC_ROUTES) {
    if (noIndexSet.has(route)) continue;
    urls.push({
      loc: `${root}${route === '/' ? '' : route}`,
      changefreq: route === '/' || route === '/blog' ? 'daily' : 'weekly',
      priority: route === '/' ? '1.0' : route.startsWith('/solutions/') ? '0.85' : '0.8',
    });
  }

  for (const post of blogs) {
    urls.push({
      loc: `${root}/blog/${post.slug}`,
      lastmod: new Date(post.updatedAt || Date.now()).toISOString().split('T')[0],
      changefreq: 'monthly',
      priority: '0.75',
    });
  }

  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;
}

function generateRobotsTxt(baseUrl) {
  const root = (baseUrl || env.siteUrl).replace(/\/+$/, '');
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${root}/sitemap.xml
`;
}

module.exports = {
  STATIC_ROUTES,
  generateSitemapXml,
  generateRobotsTxt,
};
