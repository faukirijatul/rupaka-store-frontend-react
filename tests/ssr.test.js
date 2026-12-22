import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

import productHandler from '../api/product.js';
import sitemapHandler from '../api/sitemap.js';

const id = '64b7f1a2c3d4e5f607182931';
const product = {
  _id: id,
  name: 'Cotton "Shirt" </script>',
  description: 'Soft cotton <script>alert(1)</script>',
  price: 120000,
  image: [{ url: 'https://example.com/item.jpg' }],
  category: 'Men',
  subCategory: 'Topwear',
  sizes: [{ size: 'M', quantity: 3 }],
  sold: 0,
};

const response = () => ({
  headers: {},
  statusCode: 0,
  body: '',
  setHeader(name, value) {
    this.headers[name.toLowerCase()] = value;
  },
  status(code) {
    this.statusCode = code;
    return this;
  },
  send(body) {
    this.body = body;
    return this;
  },
  end() {
    return this;
  },
});

test('product SSR returns escaped content, metadata and bootstrap data', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ success: true, product }));
  const res = response();
  await productHandler({ url: `/api/product?productId=${id}` }, res);

  assert.equal(res.statusCode, 200);
  const doc = new JSDOM(res.body).window.document;
  assert.equal(doc.querySelector('h1')?.textContent, product.name);
  assert.match(doc.title, /Cotton "Shirt"/);
  assert.ok(doc.querySelector('link[rel="canonical"]').href.endsWith(`/product/${id}`));
  assert.equal(doc.querySelector('meta[property="og:type"]').content, 'product');
  assert.equal(doc.querySelector('meta[property="og:image"]').content, product.image[0].url);
  assert.equal(doc.querySelector('meta[property="og:image:alt"]').content, product.name);
  assert.equal(doc.querySelector('link[rel="preload"][href="/images/hero-wardrobe.jpg"]'), null);
  assert.equal(doc.querySelector('noscript'), null);
  assert.equal(JSON.parse(doc.getElementById('product-bootstrap').textContent).description, product.description);
  assert.equal(JSON.parse(doc.getElementById('page-structured-data').textContent)['@graph'][0].name, product.name);
  assert.equal(doc.querySelector('script:not([type])'), null);
});

test('product SSR returns 404 for missing products and 503 for API failure', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 404 }));
  const missing = response();
  await productHandler({ url: `/api/product?productId=${id}` }, missing);
  assert.equal(missing.statusCode, 404);
  assert.equal(missing.headers['x-robots-tag'], 'noindex');
  fetchMock.mock.mockImplementation(async () => new Response(null, { status: 500 }));
  const unavailable = response();
  await productHandler({ url: `/api/product?productId=${id}` }, unavailable);
  assert.equal(unavailable.statusCode, 503);
  assert.equal(unavailable.headers['cache-control'], 'no-store');
});

test('sitemap index and product pages reflect paginated catalogue data', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    const query = new URL(url).searchParams;
    assert.ok(['1', '1000'].includes(query.get('limit')));
    return Response.json({ success: true, products: [{ _id: id }], pagination: { totalProducts: 1001 } });
  });
  const index = response();
  await sitemapHandler({ url: '/api/sitemap' }, index);
  assert.equal(index.statusCode, 200);
  assert.match(index.body, /sitemap-static\.xml/);
  assert.match(index.body, /sitemap-products-2\.xml/);
  const page = response();
  await sitemapHandler({ url: '/api/sitemap?page=2' }, page);
  assert.equal(page.statusCode, 200);
  assert.match(page.body, new RegExp(`/product/${id}`));
  const missing = response();
  await sitemapHandler({ url: '/api/sitemap?page=3' }, missing);
  assert.equal(missing.statusCode, 404);
});

test('sitemap does not report success when the API fails', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 500 }));
  const res = response();
  await sitemapHandler({ url: '/api/sitemap' }, res);
  assert.equal(res.statusCode, 503);
  assert.equal(res.headers['cache-control'], 'no-store');
});
