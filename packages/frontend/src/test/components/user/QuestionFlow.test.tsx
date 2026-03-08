import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuestionFlow } from '../../../components/user/QuestionFlow.js';
import type { QuestionConfig, SessionAnswer } from '@vdx/shared';

const questions: QuestionConfig[] = [
  {
    id: 'q1',
    order: 1,
    type: 'text',
    label: 'What city?',
    required: true,
    scoringField: 'venue.city',
    placeholder: 'Enter city...',
  },
  {
    id: 'q2',
    order: 2,
    type: 'text',
    label: 'What genre?',
    required: false,
    scoringField: 'genre',
    placeholder: 'Enter genre...',
  },
];

describe('QuestionFlow', () => {
  it('renders the current question', () => {
    render(
      <QuestionFlow
        questions={questions}
        currentIndex={0}
        answers={[]}
        onAnswer={() => {}}
        onSkip={() => {}}
        onComplete={() => {}}
      />
    );
    expect(screen.getByText('What city?')).toBeInTheDocument();
  });

  it('renders progress bar', () => {
    render(
      <QuestionFlow
        questions={questions}
        currentIndex={0}
        answers={[]}
        onAnswer={() => {}}
        onSkip={() => {}}
        onComplete={() => {}}
      />
    );
    expect(screen.getByText(/Question 1 of 2/)).toBeInTheDocument();
  });

  it('returns null when currentIndex is out of bounds', () => {
    const { container } = render(
      <QuestionFlow
        questions={questions}
        currentIndex={5}
        answers={[]}
        onAnswer={() => {}}
        onSkip={() => {}}
        onComplete={() => {}}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('calls onAnswer with a SessionAnswer when answer is submitted', async () => {
    const onAnswer = vi.fn();
    render(
      <QuestionFlow
        questions={questions}
        currentIndex={0}
        answers={[]}
        onAnswer={onAnswer}
        onSkip={() => {}}
        onComplete={() => {}}
      />
    );
    await userEvent.type(screen.getByPlaceholderText('Enter city...'), 'Chicago');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onAnswer).toHaveBeenCalledWith(
      expect.objectContaining({ questionId: 'q1', value: 'Chicago' })
    );
  });

  it('calls onComplete when answering the last question', async () => {
    const onComplete = vi.fn();
    const onAnswer = vi.fn();
    render(
      <QuestionFlow
        questions={questions}
        currentIndex={1}
        answers={[]}
        onAnswer={onAnswer}
        onSkip={() => {}}
        onComplete={onComplete}
      />
    );
    await userEvent.type(screen.getByPlaceholderText('Enter genre...'), 'Jazz');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onComplete).toHaveBeenCalled();
  });

  it('does not call onComplete when answering a non-last question', async () => {
    const onComplete = vi.fn();
    render(
      <QuestionFlow
        questions={questions}
        currentIndex={0}
        answers={[]}
        onAnswer={() => {}}
        onSkip={() => {}}
        onComplete={onComplete}
      />
    );
    await userEvent.type(screen.getByPlaceholderText('Enter city...'), 'Chicago');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('populates existing answer as initial value', () => {
    const answers: SessionAnswer[] = [
      { questionId: 'q1', value: 'Boston', answeredAt: new Date() },
    ];
    render(
      <QuestionFlow
        questions={questions}
        currentIndex={0}
        answers={answers}
        onAnswer={() => {}}
        onSkip={() => {}}
        onComplete={() => {}}
      />
    );
    expect(screen.getByDisplayValue('Boston')).toBeInTheDocument();
  });

  it('renders Skip button for optional question', () => {
    render(
      <QuestionFlow
        questions={questions}
        currentIndex={1}
        answers={[]}
        onAnswer={() => {}}
        onSkip={() => {}}
        onComplete={() => {}}
      />
    );
    expect(screen.getByRole('button', { name: 'Skip' })).toBeInTheDocument();
  });

  it('calls onSkip when Skip is clicked', async () => {
    const onSkip = vi.fn();
    render(
      <QuestionFlow
        questions={questions}
        currentIndex={1}
        answers={[]}
        onAnswer={() => {}}
        onSkip={onSkip}
        onComplete={() => {}}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(onSkip).toHaveBeenCalled();
  });

  it('applies stepOffset to progress bar', () => {
    render(
      <QuestionFlow
        questions={questions}
        currentIndex={0}
        answers={[]}
        onAnswer={() => {}}
        onSkip={() => {}}
        onComplete={() => {}}
        stepOffset={2}
        totalSteps={5}
      />
    );
    expect(screen.getByText(/Question 3 of 5/)).toBeInTheDocument();
  });
});
