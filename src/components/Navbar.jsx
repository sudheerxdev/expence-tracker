import { memo } from 'react';
import { Plus } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const Navbar = memo(function Navbar({ balance, onAddExpense, onAddIncome, theme, setTheme }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--card-border)] bg-[var(--card)]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Expense Intelligence</p>
          <h1 className="font-heading text-2xl font-bold">Premium Tracker</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden rounded-2xl border border-[var(--card-border)] bg-[var(--soft)] px-4 py-2 text-right sm:block">
            <p className="text-xs text-[var(--muted)]">Current Balance</p>
            <p className="font-heading text-lg font-bold">{balance}</p>
          </div>
          <ThemeToggle theme={theme} setTheme={setTheme} />
          <button className="btn btn-secondary" onClick={onAddIncome}>
            <Plus className="h-4 w-4" />
            Income
          </button>
          <button className="btn btn-primary" onClick={onAddExpense}>
            <Plus className="h-4 w-4" />
            Expense
          </button>
        </div>
      </div>
    </header>
  );
});

export default Navbar;
