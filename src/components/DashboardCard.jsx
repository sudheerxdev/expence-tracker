import { memo } from 'react';
import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import clsx from 'clsx';

const config = {
  income: {
    icon: ArrowDownLeft,
    tint: 'text-emerald-500',
    chip: 'bg-emerald-500/15',
  },
  expense: {
    icon: ArrowUpRight,
    tint: 'text-rose-500',
    chip: 'bg-rose-500/15',
  },
  balance: {
    icon: Wallet,
    tint: 'text-sky-500',
    chip: 'bg-sky-500/15',
  },
};

const DashboardCard = memo(function DashboardCard({ title, value, variant }) {
  const Icon = config[variant].icon;

  return (
    <article className="glass-card animate-fadeSlide">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">{title}</p>
          <p className="mt-3 text-3xl font-heading font-bold">{value}</p>
        </div>
        <div className={clsx('rounded-xl p-2.5', config[variant].chip)}>
          <Icon className={clsx('h-5 w-5', config[variant].tint)} />
        </div>
      </div>
    </article>
  );
});

export default DashboardCard;
