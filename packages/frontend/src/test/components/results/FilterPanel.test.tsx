import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilterPanel } from '../../../components/results/FilterPanel.js';
import type { FilterState } from '@vdx/shared';

const baseFilters: FilterState = { sortBy: 'relevance' };

describe('FilterPanel', () => {
  it('renders category buttons', () => {
    render(<FilterPanel filters={baseFilters} onChange={() => {}} />);
    expect(screen.getByText('Music')).toBeInTheDocument();
    expect(screen.getByText('Sports')).toBeInTheDocument();
    expect(screen.getByText('Arts & Theater')).toBeInTheDocument();
    expect(screen.getByText('Film')).toBeInTheDocument();
  });

  it('renders sort options', () => {
    render(<FilterPanel filters={baseFilters} onChange={() => {}} />);
    expect(screen.getByDisplayValue('Relevance')).toBeInTheDocument();
  });

  it('calls onChange with category added when clicking an inactive category', async () => {
    const onChange = vi.fn();
    render(<FilterPanel filters={baseFilters} onChange={onChange} />);
    await userEvent.click(screen.getByText('Music'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ categories: ['KZFzniwnSyZfZ7v7nJ'] })
    );
  });

  it('calls onChange with category removed when clicking an active category', async () => {
    const onChange = vi.fn();
    const filters: FilterState = { ...baseFilters, categories: ['KZFzniwnSyZfZ7v7nJ'] };
    render(<FilterPanel filters={filters} onChange={onChange} />);
    await userEvent.click(screen.getByText('Music'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ categories: undefined })
    );
  });

  it('calls onChange with updated sortBy when sort changes', async () => {
    const onChange = vi.fn();
    render(<FilterPanel filters={baseFilters} onChange={onChange} />);
    await userEvent.selectOptions(screen.getByRole('combobox'), 'date');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ sortBy: 'date' }));
  });

  it('calls onChange with startDate when date input changes', async () => {
    const onChange = vi.fn();
    render(<FilterPanel filters={baseFilters} onChange={onChange} />);
    const [startInput] = screen.getAllByDisplayValue('');
    await userEvent.type(startInput!, '2026-07-01');
    expect(onChange).toHaveBeenCalled();
  });

  it('shows active styling on selected category', () => {
    const filters: FilterState = { ...baseFilters, categories: ['KZFzniwnSyZfZ7v7nJ'] };
    render(<FilterPanel filters={filters} onChange={() => {}} />);
    const musicBtn = screen.getByText('Music');
    expect(musicBtn.className).toContain('bg-indigo-600');
  });

  it('shows default price range display', () => {
    render(<FilterPanel filters={baseFilters} onChange={() => {}} />);
    expect(screen.getByText(/\$0 – \$500\+/)).toBeInTheDocument();
  });
});
