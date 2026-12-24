import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Title } from '../../src/components/Title';

describe('Title', () => {
  it('renders both text parts', () => {
    render(<Title text1="CART" text2="TOTALS" />);

    expect(screen.getByText(/CART/)).toBeInTheDocument();
    expect(screen.getByText('TOTALS')).toBeInTheDocument();
  });

  it('merges the two parts into a single heading', () => {
    render(<Title text1="LATEST" text2="COLLECTIONS" />);

    expect(screen.getByText(/LATEST/).textContent).toBe('LATEST COLLECTIONS');
  });
});
