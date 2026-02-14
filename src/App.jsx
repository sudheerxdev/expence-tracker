import {
  memo,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Download, Funnel, Plus, Search, Upload } from 'lucide-react';
import Navbar from './components/Navbar';
import DashboardCard from './components/DashboardCard';
import ExpenseForm from './components/ExpenseForm';
import TransactionList from './components/TransactionList';
import {
  CATEGORIES,
  createSeedData,
  exportTransactionsToCSV,
  exportTransactionsToJSON,
  filterTransactions,
  formatCurrency,
  getSummary,
  groupByCategory,
  groupByMonth,
  importTransactionsFromJSON,
  loadTheme,
  loadTransactions,
  saveTheme,
  saveTransactions,
  sortTransactions,
} from './utils/helpers';

const ChartOverview = lazy(() => import('./components/ChartOverview'));

const App = memo(function App() {
  // App-level state: transactions, ui filters, sorting, and modal state.
  const [theme, setTheme] = useState(loadTheme);
  const [transactions, setTransactions] = useState(() => loadTransactions() || createSeedData());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formType, setFormType] = useState('expense');
  const [editingTx, setEditingTx] = useState(null);
  const [importError, setImportError] = useState('');
  const [filters, setFilters] = useState({
    query: '',
    category: 'all',
    dateFrom: '',
    dateTo: '',
  });
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

  const jsonInputRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, filters),
    [transactions, filters],
  );

  const sortedTransactions = useMemo(
    () => sortTransactions(filteredTransactions, sortConfig),
    [filteredTransactions, sortConfig],
  );

  const summary = useMemo(() => getSummary(filteredTransactions), [filteredTransactions]);

  const monthlyData = useMemo(() => groupByMonth(filteredTransactions), [filteredTransactions]);
  const categoryData = useMemo(
    () => groupByCategory(filteredTransactions.filter((item) => item.type === 'expense')),
    [filteredTransactions],
  );

  const openForm = useCallback((type, tx = null) => {
    setFormType(type);
    setEditingTx(tx);
    setIsModalOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    setIsModalOpen(false);
    setEditingTx(null);
  }, []);

  const onSubmitTransaction = useCallback((transaction) => {
    // When an id exists, we are editing. Otherwise create a new row.
    if (transaction.id) {
      setTransactions((prev) => prev.map((item) => (item.id === transaction.id ? transaction : item)));
    } else {
      setTransactions((prev) => [{ ...transaction, id: crypto.randomUUID() }, ...prev]);
    }

    setIsModalOpen(false);
    setEditingTx(null);
  }, []);

  const onDeleteTransaction = useCallback((transaction) => {
    const approved = window.confirm(`Delete transaction "${transaction.note}"?`);
    if (!approved) {
      return;
    }

    setTransactions((prev) => prev.filter((item) => item.id !== transaction.id));
  }, []);

  const onFilterChange = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const onSortChange = useCallback((field) => {
    setSortConfig((prev) => {
      if (prev.key === field) {
        return { key: field, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }

      return { key: field, direction: 'asc' };
    });
  }, []);

  const onImportJson = useCallback(async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const imported = await importTransactionsFromJSON(file);
      setTransactions(imported);
      setImportError('');
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Could not import JSON file.');
    } finally {
      event.target.value = '';
    }
  }, []);

  return (
    <div className="min-h-screen w-full bg-[var(--bg)] text-[var(--text)] transition-colors duration-300">
      <div className="background-orb background-orb-1" />
      <div className="background-orb background-orb-2" />

      <Navbar
        balance={formatCurrency(summary.balance)}
        onAddExpense={() => openForm('expense')}
        onAddIncome={() => openForm('income')}
        theme={theme}
        setTheme={setTheme}
      />

      <main className="mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 lg:px-8">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <DashboardCard title="Total Income" value={formatCurrency(summary.income)} variant="income" />
          <DashboardCard title="Total Expenses" value={formatCurrency(summary.expense)} variant="expense" />
          <DashboardCard title="Balance" value={formatCurrency(summary.balance)} variant="balance" />
        </section>

        <section className="mt-6 grid gap-4 rounded-3xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-soft backdrop-blur">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--muted)]" />
              <input
                className="input pl-9"
                placeholder="Search by note, category, amount"
                value={filters.query}
                onChange={(e) => onFilterChange('query', e.target.value)}
              />
            </div>
            <div className="relative min-w-[170px]">
              <Funnel className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--muted)]" />
              <select
                className="input pl-9"
                value={filters.category}
                onChange={(e) => onFilterChange('category', e.target.value)}
              >
                <option value="all">All categories</option>
                {CATEGORIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="date"
              className="input w-full sm:w-auto"
              value={filters.dateFrom}
              onChange={(e) => onFilterChange('dateFrom', e.target.value)}
            />
            <input
              type="date"
              className="input w-full sm:w-auto"
              value={filters.dateTo}
              onChange={(e) => onFilterChange('dateTo', e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => openForm('expense')}>
              <Plus className="h-4 w-4" />
              Add Expense
            </button>
            <button className="btn btn-secondary" onClick={() => openForm('income')}>
              <Plus className="h-4 w-4" />
              Add Income
            </button>
            <button className="btn btn-secondary" onClick={() => exportTransactionsToCSV(sortedTransactions)}>
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button className="btn btn-secondary" onClick={() => exportTransactionsToJSON(sortedTransactions)}>
              <Download className="h-4 w-4" />
              Export JSON
            </button>
            <button className="btn btn-secondary" onClick={() => jsonInputRef.current?.click()}>
              <Upload className="h-4 w-4" />
              Import JSON
            </button>
            <input
              ref={jsonInputRef}
              type="file"
              className="hidden"
              accept="application/json"
              onChange={onImportJson}
            />
          </div>

          {importError ? (
            <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-sm text-rose-400">{importError}</p>
          ) : null}
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.15fr,1.85fr]">
          <div className="glass-card animate-floatIn [animation-delay:120ms]">
            <Suspense fallback={<div className="h-[360px] animate-pulse rounded-2xl bg-[var(--soft)]" />}>
              <ChartOverview monthlyData={monthlyData} categoryData={categoryData} />
            </Suspense>
          </div>
          <div className="glass-card animate-floatIn [animation-delay:200ms]">
            <TransactionList
              transactions={sortedTransactions}
              sortConfig={sortConfig}
              onSortChange={onSortChange}
              onEdit={(item) => openForm(item.type, item)}
              onDelete={onDeleteTransaction}
            />
          </div>
        </section>
      </main>

      {isModalOpen && (
        <ExpenseForm
          type={formType}
          initialData={editingTx}
          onClose={closeForm}
          onSubmit={onSubmitTransaction}
        />
      )}
    </div>
  );
});

export default App;
