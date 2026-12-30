import { readFileSync } from 'node:fs';
import productDetail from '../../js/managed-product-detail.js';

const { escapeHtml, productMeta, renderProduct } = productDetail;
const template = readFileSync('product-managed.html', 'utf8');
const notFound = readFileSync('404.html', 'utf8');
const catalog = JSON.parse(readFileSync('data/products-index.json', 'utf8'));
const published = new Map(catalog.map(product => [product.slug, product]));
const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

export const config = {
  path: ['/product-managed', '/product-managed/', '/product-managed.html'],
  method: ['GET', 'HEAD']
};

export default function managedProduct(request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get('slug');
  const headOnly = request.method === 'HEAD';
  const summary = slug && published.get(slug);
  if (!summary) {
    return new Response(headOnly ? null : notFound, {
      status: 404,
      headers: { ...headers, 'X-Robots-Tag': 'noindex' }
    });
  }

  if (url.pathname !== '/product-managed') {
    url.pathname = '/product-managed';
    return new Response(null, { status: 301, headers: { Location: url.pathname + url.search } });
  }

  if (headOnly) return new Response(null, { headers });
  const product = JSON.parse(readFileSync(`data/products/${slug}.json`, 'utf8'));
  const meta = productMeta(product, slug);
  const markup = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}">`,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}">`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}">`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}">`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(meta.image)}">`
  ].join('\n  ');
  const content = renderProduct(product, slug, summary.alibabaListing, catalog, summary.supplierShippingTerms);
  const html = template
    .replace(/<!-- product-metadata -->[\s\S]*?<!-- \/product-metadata -->/, () => markup)
    .replace(/<!-- product-content -->[\s\S]*?<!-- \/product-content -->/, () => content);
  return new Response(html, { headers });
}
