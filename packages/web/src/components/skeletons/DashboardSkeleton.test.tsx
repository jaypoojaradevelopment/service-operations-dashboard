// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DashboardSkeleton } from './DashboardSkeleton';
import { DataQualitySkeleton } from './DataQualitySkeleton';

afterEach(cleanup);

describe('loading placeholders', () => {
  it('renders dashboard loading status and all four sections', () => {
    const { container } = render(<DashboardSkeleton />);
    expect(screen.getByRole('status', { name: 'Loading dashboard' })).toBeTruthy();
    expect(container.querySelectorAll('.card')).toHaveLength(7);
  });
  it('renders a separate data quality table placeholder', () => {
    const { container } = render(<DataQualitySkeleton />);
    expect(screen.getByRole('status', { name: 'Loading data quality' })).toBeTruthy();
    expect(container.querySelectorAll('.skeleton-row')).toHaveLength(8);
  });
});
