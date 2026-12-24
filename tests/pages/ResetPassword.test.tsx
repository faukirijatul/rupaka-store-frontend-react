import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import { ResetPassword } from '../../src/pages/ResetPassword';

describe('ResetPassword', () => {
  it('shows the invalid link state when no token is present', () => {
    render(
      <MemoryRouter initialEntries={['/reset-password']}>
        <ResetPassword />
      </MemoryRouter>
    );
    expect(screen.getByText('Invalid Reset Link')).toBeInTheDocument();
  });

  it('renders the reset form when a token is present', () => {
    render(
      <MemoryRouter initialEntries={['/reset-password?token=abc123']}>
        <ResetPassword />
      </MemoryRouter>
    );
    expect(screen.getByPlaceholderText('New password')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Confirm password')).toBeInTheDocument();
  });
});
