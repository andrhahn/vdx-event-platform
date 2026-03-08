import { render, screen } from '@testing-library/react';
import { AdminView } from '../../../components/admin/AdminView.js';
import type { QuestionConfigDocument } from '@vdx/shared';

const mockConfig: QuestionConfigDocument = {
  _id: 'cfg-1',
  version: 1,
  questions: [
    { id: 'q1', order: 1, type: 'text', label: 'What city?', required: true, scoringField: 'venue.city' },
    { id: 'q2', order: 2, type: 'text', label: 'What genre?', required: false, scoringField: 'genre' },
    { id: 'q3', order: 3, type: 'text', label: 'Budget?', required: false, scoringField: 'price' },
  ],
};

describe('AdminView', () => {
  it('shows loading state', () => {
    render(<AdminView data={null} isLoading={true} error={null} updateQuestions={async () => {}} />);
    expect(screen.getByText(/loading questions/i)).toBeInTheDocument();
  });

  it('shows error message when error is set', () => {
    render(
      <AdminView
        data={null}
        isLoading={false}
        error="Network error"
        updateQuestions={async () => {}}
      />
    );
    expect(screen.getByText('Network error')).toBeInTheDocument();
  });

  it('shows fallback error when data is null and no error message', () => {
    render(
      <AdminView data={null} isLoading={false} error={null} updateQuestions={async () => {}} />
    );
    expect(screen.getByText(/failed to load questions/i)).toBeInTheDocument();
  });

  it('renders QuestionEditor when data is available', () => {
    render(
      <AdminView
        data={mockConfig}
        isLoading={false}
        error={null}
        updateQuestions={async () => {}}
      />
    );
    expect(screen.getByText('Question Flow')).toBeInTheDocument();
  });

  it('passes questions to the editor', () => {
    render(
      <AdminView
        data={mockConfig}
        isLoading={false}
        error={null}
        updateQuestions={async () => {}}
      />
    );
    expect(screen.getByDisplayValue('What city?')).toBeInTheDocument();
    expect(screen.getByDisplayValue('What genre?')).toBeInTheDocument();
  });
});
