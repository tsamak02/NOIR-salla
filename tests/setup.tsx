import React from 'react';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
});

if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

vi.mock('@salla.sa/twilight-components-react/slider', () => ({
  SallaSlider: ({ className, children, id, type, ...props }: Record<string, unknown>) =>
    React.createElement(
      'salla-slider',
      { id, type, class: className ? String(className) : undefined, ...props },
      children
    ),
}));

vi.mock('@salla.sa/twilight-components-react/rating-stars', () => ({
  SallaRatingStars: ({ value, reviews, ...props }: Record<string, unknown>) =>
    React.createElement('salla-rating-stars', {
      value: value !== undefined ? String(value) : undefined,
      reviews: reviews !== undefined ? String(reviews) : undefined,
      ...props,
    }),
}));

vi.mock('@salla.sa/twilight-components-react/count-down', () => ({
  SallaCountDown: ({ date, preOrder, ...props }: Record<string, unknown>) =>
    React.createElement('salla-count-down', {
      'data-testid': 'salla-countdown',
      date: date ? String(date) : undefined,
      'pre-order': preOrder ? String(preOrder) : undefined,
      ...props,
    }),
}));

vi.mock('@salla.sa/twilight-components-react/add-product-button', () => ({
  SallaAddProductButton: ({
    productId,
    productStatus,
    children,
    ...props
  }: Record<string, unknown>) =>
    React.createElement(
      'salla-add-product-button',
      {
        'data-testid': 'salla-add-product-button',
        'product-id': productId ? String(productId) : undefined,
        'product-status': productStatus ? String(productStatus) : undefined,
        ...props,
      },
      children
    ),
}));
