import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { CatalogError, escapeHtml, fetchCatalog, isProductId, safeJson } from '../server/catalog.js';
import { buildProductSeo, canonicalUrl, DEFAULT_IMAGE, renderProduct } from '../dist-ssr/entry-server.js';

const replaceRequired = (html, pattern, replacement) => {
  const found = pattern instanceof RegExp ? pattern.test(html) : html.includes(pattern);
  if (!found) throw new Error(`Missing HTML placeholder: ${pattern}`);
  return html.replace(pattern, () => replacement);
};

const renderPage = (template, product, id) => {
  const path = `/product/${id}`;
  const seo = buildProductSeo(product, path);
  const url = canonicalUrl(path);
  const image = seo.image || DEFAULT_IMAGE;
  let html = replaceRequired(template, /<title>[^<]*<\/title>/, `<title>${escapeHtml(seo.title)}</title>`);

  for (const [attribute, name, value] of [
    ['name', 'description', seo.description],
    ['property', 'og:title', seo.title],
    ['property', 'og:description', seo.description],
    ['property', 'og:url', url],
    ['property', 'og:type', 'product'],
    ['property', 'og:image', image],
    ['property', 'og:image:alt', product.name],
    ['name', 'twitter:title', seo.title],
    ['name', 'twitter:description', seo.description],
    ['name', 'twitter:image', image],
  ]) {
    const pattern = new RegExp(`<meta\\s+${attribute}="${name}"\\s+content="[^"]*"\\s*/>`);
    html = replaceRequired(html, pattern, `<meta ${attribute}="${name}" content="${escapeHtml(value)}" />`);
  }

  html = replaceRequired(
    html,
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${escapeHtml(url)}" />`
  );
  html = replaceRequired(
    html,
    /<link\s+rel="preload"\s+as="image"\s+href="\/images\/hero-wardrobe\.jpg"\s+fetchpriority="high"\s*\/>/,
    ''
  );
  html = replaceRequired(html, /<noscript>[\s\S]*?<\/noscript>/, '');
  html = replaceRequired(html, '<div id="root"></div>', `<div id="root">${renderProduct(product, path)}</div>`);
  html = replaceRequired(
    html,
    '</head>',
    `<script id="page-structured-data" type="application/ld+json">${safeJson(seo.jsonLd)}</script></head>`
  );
  return replaceRequired(
    html,
    '</body>',
    `<script id="product-bootstrap" type="application/json">${safeJson(product)}</script></body>`
  );
};

export default async function productHandler(req, res) {
  const query = new URL(req.url, 'http://localhost').searchParams;
  const rawId = query.get('productId') || '';
  const id = rawId.toLowerCase();
  if (!isProductId(id)) {
    res.setHeader('X-Robots-Tag', 'noindex');
    return res.status(404).send('Product not found');
  }
  if (rawId !== id) {
    res.setHeader('Location', `/product/${id}`);
    return res.status(308).end();
  }

  try {
    const payload = await fetchCatalog(`/${id}`);
    const product = payload?.product;
    if (
      !payload?.success ||
      product?._id !== id ||
      typeof product.name !== 'string' ||
      typeof product.description !== 'string' ||
      typeof product.price !== 'number' ||
      !Array.isArray(product.image) ||
      !Array.isArray(product.sizes) ||
      typeof product.category !== 'string' ||
      typeof product.subCategory !== 'string'
    ) {
      throw new CatalogError('Catalogue API returned an invalid product');
    }

    const template = await readFile(join(process.cwd(), 'dist', 'index.html'), 'utf8');
    const html = renderPage(template, product, id);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
    return res.status(200).send(html);
  } catch (error) {
    console.error('Product SSR failed:', error);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    return res
      .status(error instanceof CatalogError && error.status === 404 ? 404 : 503)
      .send(
        error instanceof CatalogError && error.status === 404 ? 'Product not found' : 'Product temporarily unavailable'
      );
  }
}
