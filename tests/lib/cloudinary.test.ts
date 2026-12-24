import { describe, expect, it } from 'vitest';

import { optimizeImage } from '../../src/lib/cloudinary';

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
