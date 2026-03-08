import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuestionEditor } from '../../../components/admin/QuestionEditor.js';
import type { QuestionConfigDocument } from '@vdx/shared';

function makeConfig(questionCount = 3): QuestionConfigDocument {
  return {
    _id: 'cfg-1',
    version: 1,
    questions: Array.from({ length: questionCount }, (_, i) => ({
      id: `q${i + 1}`,
      order: i + 1,
      type: 'text' as const,
      label: `Question ${i + 1}`,
      required: i === 0,
      scoringField: 'name',
    })),
  };
}

describe('QuestionEditor', () => {
  it('renders all questions', () => {
    render(<QuestionEditor config={makeConfig(3)} onSave={async () => {}} />);
    expect(screen.getByDisplayValue('Question 1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Question 2')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Question 3')).toBeInTheDocument();
  });

  it('shows question count', () => {
    render(<QuestionEditor config={makeConfig(3)} onSave={async () => {}} />);
    expect(screen.getByText('3/5 questions (min 3, max 5)')).toBeInTheDocument();
  });

  it('adds a question when "+ Add Question" is clicked', async () => {
    render(<QuestionEditor config={makeConfig(3)} onSave={async () => {}} />);
    await userEvent.click(screen.getByRole('button', { name: '+ Add Question' }));
    expect(screen.getByText('4/5 questions (min 3, max 5)')).toBeInTheDocument();
  });

  it('disables "+ Add Question" when at 5 questions', async () => {
    render(<QuestionEditor config={makeConfig(5)} onSave={async () => {}} />);
    const addBtn = screen.getByRole('button', { name: '+ Add Question' });
    expect(addBtn).toBeDisabled();
  });

  it('removes a question when delete is clicked (above min)', async () => {
    render(<QuestionEditor config={makeConfig(4)} onSave={async () => {}} />);
    const deleteButtons = screen.getAllByRole('button', { name: 'Delete question' });
    await userEvent.click(deleteButtons[0]!);
    expect(screen.getByText('3/5 questions (min 3, max 5)')).toBeInTheDocument();
  });

  it('disables delete buttons when at minimum (3) questions', () => {
    render(<QuestionEditor config={makeConfig(3)} onSave={async () => {}} />);
    const deleteButtons = screen.getAllByRole('button', { name: 'Delete question' });
    deleteButtons.forEach((btn) => expect(btn).toBeDisabled());
  });

  it('calls onSave with updated config when Save Changes is clicked', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<QuestionEditor config={makeConfig(3)} onSave={onSave} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ questions: expect.any(Array) })
    );
  });

  it('shows "Saved!" after successful save', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<QuestionEditor config={makeConfig(3)} onSave={onSave} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
    expect(await screen.findByRole('button', { name: 'Saved!' })).toBeInTheDocument();
  });

  it('shows error message when save fails', async () => {
    const onSave = vi.fn().mockRejectedValue(new Error('Server error'));
    render(<QuestionEditor config={makeConfig(3)} onSave={onSave} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
    expect(await screen.findByText('Server error')).toBeInTheDocument();
  });

  it('updates question label when input changes', async () => {
    render(<QuestionEditor config={makeConfig(3)} onSave={async () => {}} />);
    const input = screen.getByDisplayValue('Question 1');
    await userEvent.clear(input);
    await userEvent.type(input, 'Updated label');
    expect(screen.getByDisplayValue('Updated label')).toBeInTheDocument();
  });

  it('moves question up when move up button is clicked', async () => {
    render(<QuestionEditor config={makeConfig(3)} onSave={async () => {}} />);
    const moveUpButtons = screen.getAllByRole('button', { name: 'Move up' });
    // Second question's move-up should not be disabled
    await userEvent.click(moveUpButtons[1]!);
    const inputs = screen.getAllByRole('textbox', { name: '' }).filter(
      (el) => el.tagName === 'INPUT' && (el as HTMLInputElement).value.startsWith('Question')
    );
    // After moving Q2 up, first label input should be 'Question 2'
    expect(inputs[0]).toHaveValue('Question 2');
  });

  it('disables move up for the first question', () => {
    render(<QuestionEditor config={makeConfig(3)} onSave={async () => {}} />);
    const moveUpButtons = screen.getAllByRole('button', { name: 'Move up' });
    expect(moveUpButtons[0]).toBeDisabled();
  });

  it('disables move down for the last question', () => {
    render(<QuestionEditor config={makeConfig(3)} onSave={async () => {}} />);
    const moveDownButtons = screen.getAllByRole('button', { name: 'Move down' });
    expect(moveDownButtons[moveDownButtons.length - 1]).toBeDisabled();
  });
});
