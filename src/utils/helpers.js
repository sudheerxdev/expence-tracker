const TX_KEY = 'premium-expense-transactions';
const THEME_KEY = 'premium-expense-theme';

export const CATEGORIES = [
  { value: 'food', label: 'Food', color: '#14b8a6' },
  { value: 'rent', label: 'Rent', color: '#8b5cf6' },
  { value: 'travel', label: 'Travel', color: '#0ea5e9' },
  { value: 'utilities', label: 'Bills & Utilities', color: '#f97316' },
  { value: 'shopping', label: 'Shopping', color: '#f43f5e' },
  { value: 'salary', label: 'Salary', color: '#22c55e' },
  { value: 'freelance', label: 'Freelance', color: '#06b6d4' },
  { value: 'investments', label: 'Investments', color: '#84cc16' },
  { value: 'other', label: 'Other', color: '#94a3b8' },
];

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

export function getCategoryMeta(value) {
  return CATEGORIES.find((item) => item.value === value) || CATEGORIES[CATEGORIES.length - 1];
}

export function loadTransactions() {
  try {
    const raw = localStorage.getItem(TX_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveTransactions(data) {
  localStorage.setItem(TX_KEY, JSON.stringify(data));
}

export function loadTheme() {
  return localStorage.getItem(THEME_KEY) || 'dark';
}

export function saveTheme(value) {
  localStorage.setItem(THEME_KEY, value);
}

export function filterTransactions(transactions, filters) {
  // Search across note/category/amount/type and apply category/date filters.
  const query = filters.query.trim().toLowerCase();

  return transactions.filter((item) => {
    const matchesCategory = filters.category === 'all' || item.category === filters.category;
    const matchesFrom = !filters.dateFrom || item.date >= filters.dateFrom;
    const matchesTo = !filters.dateTo || item.date <= filters.dateTo;
    const content = `${item.note} ${item.category} ${item.amount} ${item.type}`.toLowerCase();
    const matchesQuery = !query || content.includes(query);

    return matchesCategory && matchesFrom && matchesTo && matchesQuery;
  });
}

export function sortTransactions(transactions, sortConfig) {
  // Centralized sorting used by the transaction table header controls.
  const { key, direction } = sortConfig;
  const factor = direction === 'asc' ? 1 : -1;

  return [...transactions].sort((a, b) => {
    if (key === 'amount') {
      return (a.amount - b.amount) * factor;
    }

    if (key === 'category') {
      return a.category.localeCompare(b.category) * factor;
    }

    if (key === 'type') {
      return a.type.localeCompare(b.type) * factor;
    }

    return a.date.localeCompare(b.date) * factor;
  });
}

export function getSummary(transactions) {
  return transactions.reduce(
    (acc, item) => {
      if (item.type === 'income') {
        acc.income += item.amount;
      } else {
        acc.expense += item.amount;
      }
      acc.balance = acc.income - acc.expense;
      return acc;
    },
    { income: 0, expense: 0, balance: 0 },
  );
}

export function groupByMonth(transactions) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const base = months.map((month) => ({ month, income: 0, expense: 0 }));

  transactions.forEach((item) => {
    const index = new Date(item.date).getMonth();
    if (item.type === 'income') {
      base[index].income += item.amount;
    } else {
      base[index].expense += item.amount;
    }
  });

  return base;
}

export function groupByCategory(expenses) {
  const map = new Map();

  expenses.forEach((item) => {
    map.set(item.category, (map.get(item.category) || 0) + item.amount);
  });

  return Array.from(map.entries()).map(([category, value]) => ({
    name: getCategoryMeta(category).label,
    value,
  }));
}

export function createSeedData() {
  const thisYear = new Date().getFullYear();
  return [
    { id: '1', type: 'income', amount: 4200, category: 'salary', date: `${thisYear}-01-03`, note: 'Monthly salary' },
    { id: '2', type: 'expense', amount: 980, category: 'rent', date: `${thisYear}-01-04`, note: 'Apartment rent' },
    { id: '3', type: 'expense', amount: 145, category: 'food', date: `${thisYear}-01-08`, note: 'Groceries' },
    { id: '4', type: 'expense', amount: 72, category: 'utilities', date: `${thisYear}-01-11`, note: 'Electricity bill' },
    { id: '5', type: 'income', amount: 860, category: 'freelance', date: `${thisYear}-01-16`, note: 'Design contract' },
    { id: '6', type: 'expense', amount: 260, category: 'travel', date: `${thisYear}-01-19`, note: 'Weekend trip' },
    { id: '7', type: 'expense', amount: 110, category: 'shopping', date: `${thisYear}-01-21`, note: 'Office accessories' },
    { id: '8', type: 'income', amount: 320, category: 'investments', date: `${thisYear}-01-28`, note: 'ETF dividends' },
  ];
}

export function exportTransactionsToCSV(transactions) {
  const header = ['id', 'type', 'amount', 'category', 'date', 'note'];
  const rows = transactions.map((tx) => [
    tx.id,
    tx.type,
    tx.amount,
    tx.category,
    tx.date,
    `"${String(tx.note).replaceAll('"', '""')}"`,
  ]);

  const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `expense-transactions-${new Date().toISOString().slice(0, 10)}.csv`);
}

export function exportTransactionsToJSON(transactions) {
  const blob = new Blob([JSON.stringify(transactions, null, 2)], { type: 'application/json' });
  downloadBlob(blob, `expense-transactions-${new Date().toISOString().slice(0, 10)}.json`);
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function isValidTransactionShape(item) {
  return (
    item &&
    typeof item === 'object' &&
    (item.type === 'income' || item.type === 'expense') &&
    Number(item.amount) > 0 &&
    typeof item.category === 'string' &&
    typeof item.date === 'string' &&
    typeof item.note === 'string'
  );
}

export async function importTransactionsFromJSON(file) {
  // Accept external backup file and keep only entries with valid shape.
  const text = await file.text();
  const parsed = JSON.parse(text);

  if (!Array.isArray(parsed)) {
    throw new Error('JSON must contain an array of transactions.');
  }

  const normalized = parsed
    .filter(isValidTransactionShape)
    .map((item) => ({
      id: item.id || crypto.randomUUID(),
      type: item.type,
      amount: Number(item.amount),
      category: item.category,
      date: item.date,
      note: item.note,
    }));

  if (!normalized.length) {
    throw new Error('No valid transactions found in JSON file.');
  }

  return normalized;
}
