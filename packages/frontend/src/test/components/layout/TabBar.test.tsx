import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TabBar } from '../../../components/layout/TabBar.js';

describe('TabBar', () => {
  it('renders Discover and Admin tabs', () => {
    render(<TabBar activeTab="user" onTabChange={() => {}} />);
    expect(screen.getByText('Discover')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('calls onTabChange with "user" when Discover is clicked', async () => {
    const onTabChange = vi.fn();
    render(<TabBar activeTab="admin" onTabChange={onTabChange} />);
    await userEvent.click(screen.getByText('Discover'));
    expect(onTabChange).toHaveBeenCalledWith('user');
  });

  it('calls onTabChange with "admin" when Admin is clicked', async () => {
    const onTabChange = vi.fn();
    render(<TabBar activeTab="user" onTabChange={onTabChange} />);
    await userEvent.click(screen.getByText('Admin'));
    expect(onTabChange).toHaveBeenCalledWith('admin');
  });

  it('applies active styling to the active tab', () => {
    render(<TabBar activeTab="user" onTabChange={() => {}} />);
    const discoverBtn = screen.getByText('Discover');
    expect(discoverBtn.className).toContain('border-indigo-600');
    expect(discoverBtn.className).toContain('text-indigo-600');
  });

  it('does not apply active styling to the inactive tab', () => {
    render(<TabBar activeTab="user" onTabChange={() => {}} />);
    const adminBtn = screen.getByText('Admin');
    expect(adminBtn.className).not.toContain('border-indigo-600');
  });
});
