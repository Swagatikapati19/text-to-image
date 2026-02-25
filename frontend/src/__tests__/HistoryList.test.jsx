import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import HistoryList from '../components/HistoryList';

const makeItem = (n) => ({
  _id: `id-${n}`,
  prompt: `Test prompt ${n}`,
  imageData: `data:image/png;base64,img${n}`,
  createdAt: new Date().toISOString(),
});

describe('HistoryList', () => {
  it('shows empty state when history is empty', () => {
    render(
      <HistoryList history={[]} pagination={null} onDelete={vi.fn()} onPageChange={vi.fn()} loading={false} />
    );
    expect(screen.getByText(/no generations yet/i)).toBeInTheDocument();
  });

  it('renders all history cards', () => {
    const history = [makeItem(1), makeItem(2), makeItem(3)];
    render(
      <HistoryList history={history} pagination={null} onDelete={vi.fn()} onPageChange={vi.fn()} loading={false} />
    );
    expect(screen.getAllByRole('img')).toHaveLength(3);
  });

  it('calls onDelete with the correct id when delete button is clicked', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const history = [makeItem(1)];
    render(
      <HistoryList history={history} pagination={null} onDelete={onDelete} onPageChange={vi.fn()} loading={false} />
    );
    await user.click(screen.getByRole('button', { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith('id-1');
  });

  it('does not render pagination when there is only one page', () => {
    const history = [makeItem(1)];
    const pagination = { page: 1, pages: 1, total: 1, limit: 12 };
    render(
      <HistoryList history={history} pagination={pagination} onDelete={vi.fn()} onPageChange={vi.fn()} loading={false} />
    );
    expect(screen.queryByText(/prev/i)).not.toBeInTheDocument();
  });

  it('renders pagination controls when pages > 1', () => {
    const history = [makeItem(1)];
    const pagination = { page: 1, pages: 3, total: 30, limit: 12 };
    render(
      <HistoryList history={history} pagination={pagination} onDelete={vi.fn()} onPageChange={vi.fn()} loading={false} />
    );
    expect(screen.getByText(/prev/i)).toBeInTheDocument();
    expect(screen.getByText(/next/i)).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
  });

  it('Prev button is disabled on first page', () => {
    const pagination = { page: 1, pages: 3, total: 30, limit: 12 };
    render(
      <HistoryList history={[makeItem(1)]} pagination={pagination} onDelete={vi.fn()} onPageChange={vi.fn()} loading={false} />
    );
    expect(screen.getByText(/prev/i).closest('button')).toBeDisabled();
  });

  it('Next button is disabled on last page', () => {
    const pagination = { page: 3, pages: 3, total: 30, limit: 12 };
    render(
      <HistoryList history={[makeItem(1)]} pagination={pagination} onDelete={vi.fn()} onPageChange={vi.fn()} loading={false} />
    );
    expect(screen.getByText(/next/i).closest('button')).toBeDisabled();
  });

  it('calls onPageChange with next page number when Next is clicked', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const pagination = { page: 1, pages: 3, total: 30, limit: 12 };
    render(
      <HistoryList history={[makeItem(1)]} pagination={pagination} onDelete={vi.fn()} onPageChange={onPageChange} loading={false} />
    );
    await user.click(screen.getByText(/next/i));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
