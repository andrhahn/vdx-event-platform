import { useState } from 'react';
import type { QuestionConfig, QuestionConfigDocument, QuestionType } from '@vdx/shared';

interface QuestionEditorProps {
  config: QuestionConfigDocument;
  onSave: (updated: QuestionConfigDocument) => Promise<void>;
}

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'single_select', label: 'Single Select' },
  { value: 'multi_select', label: 'Multi Select' },
  { value: 'text', label: 'Text' },
  { value: 'range', label: 'Range' },
];

export function QuestionEditor({ config, onSave }: QuestionEditorProps) {
  const [questions, setQuestions] = useState<QuestionConfig[]>(
    [...config.questions].sort((a, b) => a.order - b.order)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function addQuestion() {
    if (questions.length >= 5) return;
    const newQ: QuestionConfig = {
      id: `question-${Date.now()}`,
      order: questions.length + 1,
      type: 'text',
      label: 'New question',
      required: false,
      scoringField: 'name',
    };
    setQuestions([...questions, newQ]);
  }

  function removeQuestion(index: number) {
    if (questions.length <= 3) return;
    const updated = questions.filter((_, i) => i !== index).map((q, i) => ({ ...q, order: i + 1 }));
    setQuestions(updated);
  }

  function moveUp(index: number) {
    if (index === 0) return;
    const updated = [...questions];
    [updated[index - 1], updated[index]] = [updated[index]!, updated[index - 1]!];
    setQuestions(updated.map((q, i) => ({ ...q, order: i + 1 })));
  }

  function moveDown(index: number) {
    if (index === questions.length - 1) return;
    const updated = [...questions];
    [updated[index], updated[index + 1]] = [updated[index + 1]!, updated[index]!];
    setQuestions(updated.map((q, i) => ({ ...q, order: i + 1 })));
  }

  function updateQuestion(index: number, patch: Partial<QuestionConfig>) {
    setQuestions(questions.map((q, i) => (i === index ? { ...q, ...patch } : q)));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      await onSave({ ...config, questions });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Question Flow</h2>
          <p className="text-sm text-gray-500">{questions.length}/5 questions (min 3, max 5)</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={addQuestion}
            disabled={questions.length >= 5}
            className="btn-secondary text-sm"
          >
            + Add Question
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-primary text-sm">
            {saving ? 'Saving...' : success ? 'Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="space-y-3">
        {questions.map((q, i) => (
          <div key={q.id} className="card space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-400 w-5">{i + 1}</span>
                <div className="flex flex-col gap-0.5">
                  <button
                    onClick={() => moveUp(i)}
                    disabled={i === 0}
                    className="text-gray-400 hover:text-gray-600 disabled:opacity-30 text-xs leading-none"
                    aria-label="Move up"
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => moveDown(i)}
                    disabled={i === questions.length - 1}
                    className="text-gray-400 hover:text-gray-600 disabled:opacity-30 text-xs leading-none"
                    aria-label="Move down"
                  >
                    ▼
                  </button>
                </div>
              </div>

              <div className="flex-1 grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Label</label>
                  <input
                    type="text"
                    value={q.label}
                    onChange={(e) => updateQuestion(i, { label: e.target.value })}
                    className="input text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                  <select
                    value={q.type}
                    onChange={(e) => updateQuestion(i, { type: e.target.value as QuestionType })}
                    className="input text-sm"
                  >
                    {QUESTION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Scoring Field
                  </label>
                  <input
                    type="text"
                    value={q.scoringField}
                    onChange={(e) => updateQuestion(i, { scoringField: e.target.value })}
                    className="input text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`required-${q.id}`}
                    checked={q.required}
                    onChange={(e) => updateQuestion(i, { required: e.target.checked })}
                    className="text-indigo-600"
                  />
                  <label htmlFor={`required-${q.id}`} className="text-sm text-gray-700">
                    Required
                  </label>
                </div>
              </div>

              <button
                onClick={() => removeQuestion(i)}
                disabled={questions.length <= 3}
                className="text-red-400 hover:text-red-600 disabled:opacity-30 text-sm shrink-0"
                aria-label="Delete question"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
