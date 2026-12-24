import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Logo } from '../../src/components/Logo';

describe('Logo', () => {
  it('renders the Rupaka wordmark', () => {
    render(<Logo />);

    expect(screen.getByText('Rupaka')).toBeInTheDocument();
  });

  it('renders the gradient mark as decorative', () => {
    const { container } = render(<Logo />);
    const mark = container.querySelector('svg');

    expect(mark).not.toBeNull();
    expect(mark).toHaveAttribute('aria-hidden', 'true');
  });

  it('paints the mark with its own gradient', () => {
    const { container } = render(<Logo />);
    const gradient = container.querySelector('linearGradient');
    const rect = container.querySelector('rect');

    expect(gradient).not.toBeNull();
    expect(rect?.getAttribute('fill')).toBe(`url(#${gradient?.id})`);
  });

  it('keeps gradient ids unique when rendered twice', () => {
    const { container } = render(
      <>
        <Logo />
        <Logo />
      </>
    );
    const ids = Array.from(container.querySelectorAll('linearGradient'), (gradient) => gradient.id);

    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });
});
