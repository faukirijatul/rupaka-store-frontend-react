import { CatalogError, SITE_URL, escapeHtml, fetchCatalog, isProductId } from '../server/catalog.js';

const PAGE_SIZE = 1000;
const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>';
const xmlUrl = (path) => escapeHtml(`${SITE_URL}${path}`);

export default async function sitemapHandler(req, res) {
  const query = new URL(req.url, 'http://localhost').searchParams;
  const pageParam = query.get('page');
  const page = pageParam === null ? null : Number(pageParam);
  if (pageParam !== null && (!/^[1-9]\d*$/.test(pageParam) || !Number.isSafeInteger(page))) {
    return res.status(404).send('Sitemap not found');
  }

  try {
    const payload = await fetchCatalog(`?limit=${page === null ? 1 : PAGE_SIZE}&page=${page ?? 1}`);
    const total = payload?.pagination?.totalProducts;
    if (!payload?.success || !Number.isSafeInteger(total) || total < 0 || !Array.isArray(payload.products)) {
      throw new CatalogError('Catalogue API returned invalid pagination');
    }

    const pages = Math.ceil(total / PAGE_SIZE);
    let xml;
    if (page === null) {
      if (pages + 1 > 50000) throw new CatalogError('Sitemap index exceeds 50000 entries');
      const entries = [
        `<sitemap><loc>${xmlUrl('/sitemap-static.xml')}</loc></sitemap>`,
        ...Array.from(
          { length: pages },
          (_, index) => `<sitemap><loc>${xmlUrl(`/sitemap-products-${index + 1}.xml`)}</loc></sitemap>`
        ),
      ];
      xml = `${xmlHeader}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</sitemapindex>`;
    } else {
      if (page > pages) return res.status(404).send('Sitemap not found');
      const entries = payload.products.map((product) => {
        if (!isProductId(product?._id)) throw new CatalogError('Catalogue API returned an invalid product ID');
        return `<url><loc>${xmlUrl(`/product/${product._id}`)}</loc></url>`;
      });
      xml = `${xmlHeader}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>`;
    }
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).send(xml);
  } catch (error) {
    console.error('Sitemap generation failed:', error);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).send('Sitemap temporarily unavailable');
  }
}
