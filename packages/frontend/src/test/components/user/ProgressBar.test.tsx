import { render, screen } from '@testing-library/react';
import { ProgressBar } from '../../../components/user/ProgressBar.js';

describe('ProgressBar', () => {
  it('displays current and total question numbers', () => {
    render(<ProgressBar current={2} total={5} />);
    expect(screen.getByText('Question 2 of 5')).toBeInTheDocument();
  });

  it('displays calculated percentage', () => {
    render(<ProgressBar current={1} total={4} />);
    expect(screen.getByText('25%')).toBeInTheDocument();
  });

  it('rounds percentage to nearest integer', () => {
    render(<ProgressBar current={1} total={3} />);
    expect(screen.getByText('33%')).toBeInTheDocument();
  });

  it('renders 100% when complete', () => {
    render(<ProgressBar current={5} total={5} />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('renders 0% when total is 0 to avoid division by zero', () => {
    render(<ProgressBar current={0} total={0} />);
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('applies correct width style to progress bar fill', () => {
    const { container } = render(<ProgressBar current={2} total={4} />);
    const fill = container.querySelector('[style]');
    expect(fill).toHaveStyle({ width: '50%' });
  });
});
