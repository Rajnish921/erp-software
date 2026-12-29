import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, 'dist/client');
const serverEntry = path.resolve(__dirname, 'dist/server/entry-server.js');

const ROUTES_TO_PRERENDER = [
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

async function runPrerender() {
  const templatePath = path.join(clientDist, 'index.html');
  if (!fs.existsSync(templatePath) || !fs.existsSync(serverEntry)) {
    throw new Error('Run `npm run build` before `npm run prerender`.');
  }

  const template = fs.readFileSync(templatePath, 'utf-8');
  const { render } = await import(pathToFileURL(serverEntry).href);

  for (const route of ROUTES_TO_PRERENDER) {
    const { html, headTags } = render(route);
    const fullHtml = template
      .replace('<!--ssr-head-->', headTags)
      .replace('<!--ssr-outlet-->', html);

    const outPath =
      route === '/'
        ? path.join(clientDist, 'index.html')
        : path.join(clientDist, route.replace(/^\/+/, ''), 'index.html');

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, fullHtml, 'utf-8');
    console.log(`[Prerender] Generated ${path.relative(clientDist, outPath)}`);
  }
}

runPrerender().catch((err) => {
  console.error('[Prerender] Failed:', err);
  process.exit(1);
});
