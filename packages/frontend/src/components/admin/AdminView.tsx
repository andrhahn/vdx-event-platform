import type { QuestionConfigDocument } from '@vdx/shared';
import { QuestionEditor } from './QuestionEditor.js';

interface AdminViewProps {
  data: QuestionConfigDocument | null;
  isLoading: boolean;
  error: string | null;
  updateQuestions: (updated: QuestionConfigDocument) => Promise<void>;
}

export function AdminView({ data, isLoading, error, updateQuestions }: AdminViewProps) {
  if (isLoading) {
    return <div className="p-8 text-center text-gray-500">Loading questions...</div>;
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center text-red-600">{error ?? 'Failed to load questions'}</div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <QuestionEditor config={data} onSave={updateQuestions} />
    </div>
  );
}
