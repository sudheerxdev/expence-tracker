import { memo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
  Legend,
} from 'recharts';

const COLORS = ['#14b8a6', '#0ea5e9', '#6366f1', '#f97316', '#f43f5e', '#22c55e'];

const ChartOverview = memo(function ChartOverview({ monthlyData, categoryData }) {
  const [view, setView] = useState('month');

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-heading text-lg font-semibold">Analytics</h3>
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--soft)] p-1">
          <button className={`rounded-lg px-3 py-1.5 text-sm ${view === 'month' ? 'bg-[var(--card)]' : ''}`} onClick={() => setView('month')}>
            Month View
          </button>
          <button className={`rounded-lg px-3 py-1.5 text-sm ${view === 'category' ? 'bg-[var(--card)]' : ''}`} onClick={() => setView('category')}>
            Category View
          </button>
        </div>
      </div>

      {view === 'month' ? (
        <div className="h-[340px] rounded-2xl bg-[var(--soft)]/70 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
              <XAxis dataKey="month" stroke="var(--muted)" />
              <YAxis stroke="var(--muted)" />
              <Tooltip
                cursor={{ fill: 'var(--soft)' }}
                contentStyle={{
                  borderRadius: 14,
                  border: '1px solid var(--card-border)',
                  background: 'var(--card)',
                  color: 'var(--text)',
                }}
              />
              <Legend />
              <Bar dataKey="income" fill="#14b8a6" radius={[8, 8, 0, 0]} />
              <Bar dataKey="expense" fill="#f43f5e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-[340px] rounded-2xl bg-[var(--soft)]/70 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData.length ? categoryData : [{ name: 'No expenses', value: 1 }]}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={110}
                dataKey="value"
                paddingAngle={2}
              >
                {(categoryData.length ? categoryData : [{ name: 'No expenses', value: 1 }]).map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: 14,
                  border: '1px solid var(--card-border)',
                  background: 'var(--card)',
                  color: 'var(--text)',
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
});

export default ChartOverview;
