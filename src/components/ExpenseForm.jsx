import { memo, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES } from '../utils/helpers';

const ExpenseForm = memo(function ExpenseForm({ type, initialData, onClose, onSubmit }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const mode = initialData ? 'edit' : 'create';
  const title = mode === 'edit' ? `Edit ${type === 'income' ? 'Income' : 'Expense'}` : `Add ${type === 'income' ? 'Income' : 'Expense'}`;

  const categories = useMemo(
    () =>
      CATEGORIES.filter((item) => {
        if (type === 'income') {
          return item.value === 'salary' || item.value === 'freelance' || item.value === 'investments' || item.value === 'other';
        }
        return item.value !== 'salary' && item.value !== 'freelance' && item.value !== 'investments';
      }),
    [type],
  );

  useEffect(() => {
    if (!initialData) {
      setCategory(categories[0]?.value || 'other');
      return;
    }

    setAmount(String(initialData.amount));
    setCategory(initialData.category);
    setDate(initialData.date);
    setNote(initialData.note);
  }, [initialData, categories]);

  const submitHandler = (event) => {
    event.preventDefault();
    const numericAmount = Number(amount);

    if (!numericAmount || numericAmount <= 0) {
      setError('Amount must be greater than 0.');
      return;
    }

    if (!date) {
      setError('Please select a date.');
      return;
    }

    if (!category) {
      setError('Please choose a category.');
      return;
    }

    setError('');
    onSubmit({
      id: initialData?.id,
      amount: numericAmount,
      category,
      date,
      note: note.trim() || `${type === 'income' ? 'Income' : 'Expense'} entry`,
      type,
    });
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--card-border)] bg-[var(--card)] p-6 shadow-glow">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-heading text-2xl font-bold">{title}</h3>
          <button className="btn-icon" onClick={onClose} aria-label="close modal">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form className="space-y-4" onSubmit={submitHandler}>
          <div>
            <label className="label">Amount ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="input"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div>
            <label className="label">Category</label>
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Date</label>
            <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div>
            <label className="label">Note</label>
            <input
              className="input"
              placeholder="Dinner with team"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {error ? <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-sm text-rose-400">{error}</p> : null}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {mode === 'edit' ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

export default ExpenseForm;
