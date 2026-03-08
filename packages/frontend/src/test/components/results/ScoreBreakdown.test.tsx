import { render, screen } from '@testing-library/react';
import { ScoreBreakdown } from '../../../components/results/ScoreBreakdown.js';
import type { ScoreBreakdown as ScoreBreakdownType } from '@vdx/shared';

const breakdown: ScoreBreakdownType[] = [
  { questionId: 'date-range', label: 'When are you looking to go?', weight: 15, matched: true, contribution: 15 },
  { questionId: 'keyword', label: 'Any specific artist?', weight: 20, matched: false, contribution: 0 },
];

describe('ScoreBreakdown', () => {
  it('displays the score percentage', () => {
    render(<ScoreBreakdown score={75} breakdown={[]} />);
    expect(screen.getByText('75% match')).toBeInTheDocument();
  });

  it('applies green styling for score >= 70', () => {
    const { container } = render(<ScoreBreakdown score={70} breakdown={[]} />);
    const badge = container.querySelector('.bg-green-100');
    expect(badge).toBeInTheDocument();
  });

  it('applies yellow styling for score >= 40 and < 70', () => {
    const { container } = render(<ScoreBreakdown score={50} breakdown={[]} />);
    const badge = container.querySelector('.bg-yellow-100');
    expect(badge).toBeInTheDocument();
  });

  it('applies gray styling for score < 40', () => {
    const { container } = render(<ScoreBreakdown score={20} breakdown={[]} />);
    const badge = container.querySelector('.bg-gray-100');
    expect(badge).toBeInTheDocument();
  });

  it('renders breakdown panel with all question labels', () => {
    render(<ScoreBreakdown score={50} breakdown={breakdown} />);
    expect(screen.getByText('When are you looking to go?')).toBeInTheDocument();
    expect(screen.getByText('Any specific artist?')).toBeInTheDocument();
  });

  it('shows +contribution for matched questions', () => {
    render(<ScoreBreakdown score={50} breakdown={breakdown} />);
    expect(screen.getByText('+15')).toBeInTheDocument();
  });

  it('shows dash for unmatched questions', () => {
    render(<ScoreBreakdown score={50} breakdown={breakdown} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});
