import { useState, useRef } from 'react';
import type { QuestionConfig } from '@vdx/shared';

type AnswerValue = string | string[] | { min: number; max: number };

interface QuestionCardProps {
  question: QuestionConfig;
  initialValue?: AnswerValue;
  onAnswer: (value: AnswerValue) => void;
  onBack?: () => void;
  onSkip?: () => void;
}

export function QuestionCard({
  question,
  initialValue,
  onAnswer,
  onBack,
  onSkip,
}: QuestionCardProps) {
  const [value, setValue] = useState<AnswerValue>(initialValue ?? getDefaultValue(question));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid(value)) return;
    onAnswer(value);
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">{question.label}</h2>

      {question.type === 'single_select' && question.options && (
        <div className="grid gap-2">
          {question.options.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:border-indigo-400 has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50 transition-colors"
            >
              <input
                type="radio"
                name={question.id}
                value={opt.value}
                checked={value === opt.value}
                onChange={() => setValue(opt.value)}
                className="text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm font-medium text-gray-700">{opt.label}</span>
            </label>
          ))}
        </div>
      )}

      {question.type === 'multi_select' && question.options && (
        <div className="grid gap-2">
          {question.options.map((opt) => {
            const selected = Array.isArray(value) && value.includes(opt.value);
            return (
              <label
                key={opt.value}
                className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:border-indigo-400 has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50 transition-colors"
              >
                <input
                  type="checkbox"
                  value={opt.value}
                  checked={selected}
                  onChange={(e) => {
                    const arr = Array.isArray(value) ? value : [];
                    setValue(
                      e.target.checked ? [...arr, opt.value] : arr.filter((v) => v !== opt.value)
                    );
                  }}
                  className="text-indigo-600 focus:ring-indigo-500 rounded"
                />
                <span className="text-sm font-medium text-gray-700">{opt.label}</span>
              </label>
            );
          })}
        </div>
      )}

      {question.type === 'text' && (
        <input
          type="text"
          inputMode={
            (question.inputMode as React.HTMLAttributes<HTMLInputElement>['inputMode']) ?? 'text'
          }
          pattern={question.pattern}
          maxLength={question.maxLength}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => setValue(e.target.value)}
          placeholder={question.placeholder ?? 'Type your answer...'}
          className="input"
        />
      )}

      {question.type === 'range' && question.rangeConfig && (
        <RangeInput
          config={question.rangeConfig}
          value={
            typeof value === 'object' && !Array.isArray(value)
              ? (value as { min: number; max: number })
              : { min: question.rangeConfig.min, max: question.rangeConfig.max }
          }
          onChange={(v) => setValue(v)}
        />
      )}

      <div className="flex items-center justify-between pt-2">
        <div className="flex gap-2">
          {onBack && (
            <button type="button" onClick={onBack} className="btn-secondary">
              Back
            </button>
          )}
          {!question.required && onSkip && (
            <button type="button" onClick={onSkip} className="btn-ghost">
              Skip
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={question.required && !isValid(value, question.pattern)}
          className="btn-primary"
        >
          Continue
        </button>
      </div>
    </form>
  );
}

function getDefaultValue(q: QuestionConfig): AnswerValue {
  if (q.type === 'multi_select') return [];
  if (q.type === 'range' && q.rangeConfig)
    return { min: q.rangeConfig.min, max: q.rangeConfig.max };
  return '';
}

function isValid(value: AnswerValue, pattern?: string): boolean {
  if (typeof value === 'string') {
    if (pattern) return new RegExp(pattern).test(value);
    return value.trim().length > 0;
  }
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

interface RangeInputProps {
  config: { min: number; max: number; unit: string; field: string };
  value: { min: number; max: number };
  onChange: (v: { min: number; max: number }) => void;
}

function RangeInput({ config, value, onChange }: RangeInputProps) {
  const isDate = config.unit === 'days';
  // eslint-disable-next-line react-hooks/purity
  const nowRef = useRef(Date.now());

  if (isDate) {
    const today = new Date(nowRef.current);
    const toDateStr = (d: Date) => d.toISOString().split('T')[0] ?? '';
    const fromTimestamp = (n: number) => toDateStr(new Date(nowRef.current + n * 86400000));

    return (
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">From</label>
          <input
            type="date"
            min={toDateStr(today)}
            value={fromTimestamp(value.min)}
            onChange={(e) =>
              onChange({
                ...value,
                min: Math.round((new Date(e.target.value).getTime() - Date.now()) / 86400000),
              })
            }
            className="input"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">To</label>
          <input
            type="date"
            min={toDateStr(today)}
            value={fromTimestamp(value.max)}
            onChange={(e) =>
              onChange({
                ...value,
                max: Math.round((new Date(e.target.value).getTime() - Date.now()) / 86400000),
              })
            }
            className="input"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-sm text-gray-600">
        <span>
          {config.unit === 'USD' ? '$' : ''}
          {value.min}
          {config.unit !== 'USD' ? ` ${config.unit}` : ''}
        </span>
        <span>
          {config.unit === 'USD' ? '$' : ''}
          {value.max}
          {value.max >= config.max ? '+' : ''}
          {config.unit !== 'USD' ? ` ${config.unit}` : ''}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Min</label>
          <input
            type="range"
            min={config.min}
            max={config.max}
            value={value.min}
            onChange={(e) => onChange({ ...value, min: Number(e.target.value) })}
            className="w-full accent-indigo-600"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Max</label>
          <input
            type="range"
            min={config.min}
            max={config.max}
            value={value.max}
            onChange={(e) => onChange({ ...value, max: Number(e.target.value) })}
            className="w-full accent-indigo-600"
          />
        </div>
      </div>
    </div>
  );
}
