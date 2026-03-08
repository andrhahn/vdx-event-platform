import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuestionCard } from '../../../components/user/QuestionCard.js';
import type { QuestionConfig } from '@vdx/shared';

const textQuestion: QuestionConfig = {
  id: 'q-text',
  order: 1,
  type: 'text',
  label: 'What city?',
  required: true,
  scoringField: 'venue.city',
  placeholder: 'Enter city...',
};

const singleSelectQuestion: QuestionConfig = {
  id: 'q-select',
  order: 2,
  type: 'single_select',
  label: 'How far will you travel?',
  required: false,
  scoringField: 'venue.distance',
  options: [
    { value: '10', label: '10 miles' },
    { value: '25', label: '25 miles' },
  ],
};

const multiSelectQuestion: QuestionConfig = {
  id: 'q-multi',
  order: 3,
  type: 'multi_select',
  label: 'What genres?',
  required: false,
  scoringField: 'genre',
  options: [
    { value: 'rock', label: 'Rock' },
    { value: 'jazz', label: 'Jazz' },
  ],
};

describe('QuestionCard', () => {
  it('renders the question label', () => {
    render(<QuestionCard question={textQuestion} onAnswer={() => {}} />);
    expect(screen.getByText('What city?')).toBeInTheDocument();
  });

  it('renders a text input for text questions', () => {
    render(<QuestionCard question={textQuestion} onAnswer={() => {}} />);
    expect(screen.getByPlaceholderText('Enter city...')).toBeInTheDocument();
  });

  it('calls onAnswer with text value on submit', async () => {
    const onAnswer = vi.fn();
    render(<QuestionCard question={textQuestion} onAnswer={onAnswer} />);
    await userEvent.type(screen.getByPlaceholderText('Enter city...'), 'New York');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onAnswer).toHaveBeenCalledWith('New York');
  });

  it('does not call onAnswer when required text is empty', async () => {
    const onAnswer = vi.fn();
    render(<QuestionCard question={textQuestion} onAnswer={onAnswer} />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onAnswer).not.toHaveBeenCalled();
  });

  it('renders radio buttons for single_select questions', () => {
    render(<QuestionCard question={singleSelectQuestion} onAnswer={() => {}} />);
    expect(screen.getByLabelText('10 miles')).toBeInTheDocument();
    expect(screen.getByLabelText('25 miles')).toBeInTheDocument();
  });

  it('calls onAnswer with selected radio value', async () => {
    const onAnswer = vi.fn();
    render(<QuestionCard question={singleSelectQuestion} onAnswer={onAnswer} />);
    await userEvent.click(screen.getByLabelText('10 miles'));
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onAnswer).toHaveBeenCalledWith('10');
  });

  it('renders checkboxes for multi_select questions', () => {
    render(<QuestionCard question={multiSelectQuestion} onAnswer={() => {}} />);
    expect(screen.getByLabelText('Rock')).toBeInTheDocument();
    expect(screen.getByLabelText('Jazz')).toBeInTheDocument();
  });

  it('calls onAnswer with array of selected values for multi_select', async () => {
    const onAnswer = vi.fn();
    render(<QuestionCard question={multiSelectQuestion} onAnswer={onAnswer} />);
    await userEvent.click(screen.getByLabelText('Rock'));
    await userEvent.click(screen.getByLabelText('Jazz'));
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onAnswer).toHaveBeenCalledWith(['rock', 'jazz']);
  });

  it('renders Back button when onBack is provided', () => {
    render(<QuestionCard question={textQuestion} onAnswer={() => {}} onBack={() => {}} />);
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
  });

  it('calls onBack when Back is clicked', async () => {
    const onBack = vi.fn();
    render(<QuestionCard question={textQuestion} onAnswer={() => {}} onBack={onBack} />);
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalled();
  });

  it('renders Skip button for optional questions when onSkip is provided', () => {
    render(
      <QuestionCard question={singleSelectQuestion} onAnswer={() => {}} onSkip={() => {}} />
    );
    expect(screen.getByRole('button', { name: 'Skip' })).toBeInTheDocument();
  });

  it('does not render Skip button for required questions', () => {
    render(<QuestionCard question={textQuestion} onAnswer={() => {}} onSkip={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Skip' })).not.toBeInTheDocument();
  });

  it('populates initial value from initialValue prop', () => {
    render(
      <QuestionCard question={textQuestion} initialValue="Chicago" onAnswer={() => {}} />
    );
    expect(screen.getByDisplayValue('Chicago')).toBeInTheDocument();
  });
});
