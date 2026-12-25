import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';

import { Storefront, StorefrontContent } from './components/layout/Storefront';
import { createStore } from './redux/store';
export { buildProductSeo } from './lib/productSeo';
export { canonicalUrl, DEFAULT_IMAGE } from './lib/seo';
import type { Product } from './types';

export const renderProduct = (product: Product, path: string) =>
  renderToString(
    <Storefront store={createStore(product)} restoreCart>
      <StaticRouter location={path}>
        <StorefrontContent />
      </StaticRouter>
    </Storefront>
  );
