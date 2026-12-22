export const SITE_URL = (process.env.VITE_SITE_URL || 'https://rupaka.fauki.com').replace(/\/+$/, '');
const API_URL = (process.env.VITE_API_URL || 'https://rupaka-api.fauki.com').replace(/\/+$/, '');

export class CatalogError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

export const fetchCatalog = async (path) => {
  const response = await fetch(`${API_URL}/api/v1/products${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    throw new CatalogError(`Catalogue API returned ${response.status}`, response.status === 404 ? 404 : 502);
  }
  return response.json();
};

export const isProductId = (id) => typeof id === 'string' && /^[a-f\d]{24}$/.test(id);

export const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const safeJson = (value) =>
  JSON.stringify(value).replace(
    /[<>&\u2028\u2029]/g,
    (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`
  );
