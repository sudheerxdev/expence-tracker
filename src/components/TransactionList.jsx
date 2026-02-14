import { memo } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Car,
  CircleDollarSign,
  Home,
  Lightbulb,
  Pencil,
  Salad,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { formatCurrency, getCategoryMeta } from '../utils/helpers';

const iconMap = {
  food: Salad,
  rent: Home,
  travel: Car,
  utilities: Lightbulb,
  shopping: ShoppingBag,
  salary: CircleDollarSign,
  freelance: Sparkles,
  investments: CircleDollarSign,
  other: ShoppingBag,
};

function SortButton({ field, sortConfig, onSortChange, label }) {
  const isActive = sortConfig.key === field;
  const direction = isActive ? sortConfig.direction : null;

  return (
    <button
      type="button"
      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--text)]"
      onClick={() => onSortChange(field)}
      aria-label={`sort by ${label}`}
    >
      {label}
      {isActive ? (direction === 'asc' ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />) : null}
    </button>
  );
}

const TransactionList = memo(function TransactionList({
  transactions,
  sortConfig,
  onSortChange,
  onEdit,
  onDelete,
}) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-heading text-lg font-semibold">Transactions</h3>
        <p className="text-xs text-[var(--muted)]">{transactions.length} items</p>
      </div>

      {transactions.length ? (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-[var(--card-border)] lg:block">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-[var(--soft)]/80">
                <tr>
                  <th className="px-3 py-2 text-left"><SortButton field="date" sortConfig={sortConfig} onSortChange={onSortChange} label="Date" /></th>
                  <th className="px-3 py-2 text-left"><SortButton field="category" sortConfig={sortConfig} onSortChange={onSortChange} label="Category" /></th>
                  <th className="px-3 py-2 text-left"><SortButton field="type" sortConfig={sortConfig} onSortChange={onSortChange} label="Type" /></th>
                  <th className="px-3 py-2 text-left">Note</th>
                  <th className="px-3 py-2 text-right"><SortButton field="amount" sortConfig={sortConfig} onSortChange={onSortChange} label="Amount" /></th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((item) => {
                  const meta = getCategoryMeta(item.category);
                  const isExpense = item.type === 'expense';

                  return (
                    <tr key={item.id} className="border-t border-[var(--card-border)]">
                      <td className="px-3 py-2.5">{item.date}</td>
                      <td className="px-3 py-2.5">{meta.label}</td>
                      <td className="px-3 py-2.5">
                        <span className={isExpense ? 'text-rose-400' : 'text-emerald-400'}>
                          {isExpense ? 'Expense' : 'Income'}
                        </span>
                      </td>
                      <td className="max-w-[260px] truncate px-3 py-2.5">{item.note}</td>
                      <td className="px-3 py-2.5 text-right font-semibold">
                        <span className={isExpense ? 'text-rose-400' : 'text-emerald-400'}>
                          {isExpense ? '-' : '+'}
                          {formatCurrency(item.amount)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex justify-end gap-2">
                          <button type="button" className="btn-icon" onClick={() => onEdit(item)} aria-label="edit transaction">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button type="button" className="btn-icon" onClick={() => onDelete(item)} aria-label="delete transaction">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-2 lg:hidden">
            {transactions.map((item) => {
              const meta = getCategoryMeta(item.category);
              const Icon = iconMap[item.category] || ShoppingBag;
              const isExpense = item.type === 'expense';

              return (
                <article
                  key={item.id}
                  className="flex items-center justify-between rounded-2xl border border-[var(--card-border)] bg-[var(--soft)]/65 px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-xl p-2" style={{ backgroundColor: `${meta.color}1A` }}>
                      <Icon className="h-4 w-4" style={{ color: meta.color }} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{item.note}</p>
                      <p className="truncate text-xs text-[var(--muted)]">
                        {meta.label} • {item.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className={isExpense ? 'text-rose-400' : 'text-emerald-400'}>
                      {isExpense ? '-' : '+'}
                      {formatCurrency(item.amount)}
                    </p>
                    <button type="button" className="btn-icon" onClick={() => onEdit(item)} aria-label="edit transaction">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" className="btn-icon" onClick={() => onDelete(item)} aria-label="delete transaction">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--card-border)] p-6 text-center text-sm text-[var(--muted)]">
          No transactions match your filters.
        </div>
      )}
    </div>
  );
});

export default TransactionList;
