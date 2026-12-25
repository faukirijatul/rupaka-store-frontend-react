import { describe, expect, it } from 'vitest';

import { buildImageSrcSet, optimizeImage } from '@/lib/cloudinary';

describe('optimizeImage', () => {
  it('adds auto format, auto quality and width to Cloudinary URLs', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/v1712345678/rupaka/products/p1.jpg';

    expect(optimizeImage(url, 400)).toBe(
      'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_400/v1712345678/rupaka/products/p1.jpg'
    );
  });

  it('returns non-Cloudinary URLs untouched', () => {
    const url = 'https://images.unsplash.com/photo-1?w=900';

    expect(optimizeImage(url, 400)).toBe(url);
  });

  it('returns an empty string for missing URLs', () => {
    expect(optimizeImage(undefined)).toBe('');
    expect(optimizeImage('')).toBe('');
  });
});

describe('buildImageSrcSet', () => {
  it('builds responsive srcset descriptors for Cloudinary URLs', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/v1712345678/rupaka/products/p1.jpg';

    expect(buildImageSrcSet(url, [200, 400])).toBe(
      `${optimizeImage(url, 200)} 200w, ${optimizeImage(url, 400)} 400w`
    );
  });

  it('returns undefined for non-Cloudinary or missing URLs', () => {
    expect(buildImageSrcSet('https://images.unsplash.com/photo-1?w=900')).toBeUndefined();
    expect(buildImageSrcSet(undefined)).toBeUndefined();
  });
});
