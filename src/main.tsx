import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import './index.css';
import { Storefront, StorefrontContent } from './components/layout/Storefront';
import store, { createStore } from './redux/store';
import type { Product } from './types';

// Warm up the API connection as early as possible so the first product
// request does not pay for DNS + TLS negotiation.
const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

if (apiUrl) {
  try {
    const { origin } = new URL(apiUrl, window.location.origin);

    if (origin !== window.location.origin) {
      const preconnect = document.createElement('link');
      preconnect.rel = 'preconnect';
      preconnect.href = origin;
      preconnect.crossOrigin = '';
      document.head.appendChild(preconnect);
    }
  } catch {
    // Ignore malformed API URLs; requests will still work without the hint.
  }
}

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element not found');
}

const bootstrap = document.getElementById('product-bootstrap');
const product = bootstrap?.textContent ? (JSON.parse(bootstrap.textContent) as Product) : undefined;
const app = (
  <Storefront store={product ? createStore(product) : store} restoreCart={!!product}>
    <BrowserRouter>
      <StorefrontContent />
    </BrowserRouter>
  </Storefront>
);

if (product) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
