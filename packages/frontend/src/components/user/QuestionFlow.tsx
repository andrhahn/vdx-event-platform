import { ProgressBar } from './ProgressBar.js';
import { QuestionCard } from './QuestionCard.js';
import type { QuestionConfig, SessionAnswer } from '@vdx/shared';

interface QuestionFlowProps {
  questions: QuestionConfig[];
  currentIndex: number;
  answers: SessionAnswer[];
  onAnswer: (answer: SessionAnswer) => void;
  onBack?: () => void;
  onSkip: () => void;
  onComplete: () => void;
  stepOffset?: number;
  totalSteps?: number;
}

export function QuestionFlow({
  questions,
  currentIndex,
  answers,
  onAnswer,
  onBack,
  onSkip,
  onComplete,
  stepOffset = 0,
  totalSteps,
}: QuestionFlowProps) {
  const question = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;

  if (!question) return null;

  const existingAnswer = answers.find((a) => a.questionId === question.id);

  function handleAnswer(value: SessionAnswer['value']) {
    const answer: SessionAnswer = {
      questionId: question!.id,
      value,
      answeredAt: new Date(),
    };
    onAnswer(answer);
    if (isLast) {
      onComplete();
    }
  }

  return (
    <div className="space-y-6">
      <ProgressBar current={currentIndex + 1 + stepOffset} total={totalSteps ?? questions.length} />
      <QuestionCard
        key={question.id}
        question={question}
        initialValue={existingAnswer?.value}
        onAnswer={handleAnswer}
        onBack={onBack}
        onSkip={!question.required ? onSkip : undefined}
      />
    </div>
  );
}
