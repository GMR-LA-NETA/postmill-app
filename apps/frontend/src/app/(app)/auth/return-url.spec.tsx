import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import ReturnUrlComponent from './return.url.component';

// Visiting /auth/* WITHOUT ?returnUrl= must not store anything: `new URL(null, origin)`
// resolves to `<origin>/null`, which passed the same-origin check and persisted the
// string "null" — navigateAfterAuth then sent every login to the 404 page /auth/null.

let searchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  useSearchParams: () => searchParams,
}));

describe('ReturnUrlComponent', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('stores nothing when there is no returnUrl param', () => {
    searchParams = new URLSearchParams();
    render(<ReturnUrlComponent />);
    expect(window.localStorage.getItem('returnUrl')).toBeNull();
  });

  it('stores a same-origin returnUrl', () => {
    searchParams = new URLSearchParams({ returnUrl: '/launches?x=1' });
    render(<ReturnUrlComponent />);
    expect(window.localStorage.getItem('returnUrl')).toBe('/launches?x=1');
  });

  it('rejects an off-site returnUrl', () => {
    searchParams = new URLSearchParams({ returnUrl: 'https://evil.example.com/' });
    render(<ReturnUrlComponent />);
    expect(window.localStorage.getItem('returnUrl')).toBeNull();
  });
});
