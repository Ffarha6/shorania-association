import { Search, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { fmt, toneOf, type Tone } from "@/lib/data";
import { cn } from "@/lib/utils";

const toneClass: Record<Tone, string> = {
  success: "bg-success/12 text-success",
  warning: "bg-warning/15 text-warning",
  info: "bg-info/12 text-info",
  danger: "bg-destructive/10 text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

export function StatusBadge({ label }: { label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
        toneClass[toneOf(label)],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function PageHeader({
  icon: Icon,
  title,
  desc,
  children,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
          <Icon className="size-7" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold text-foreground md:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
        </div>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

const statTone = {
  green: "bg-primary text-primary-foreground",
  olive: "bg-accent text-accent-foreground",
  sand: "bg-sand text-secondary-foreground",
  info: "bg-info/12 text-info",
  warning: "bg-warning/15 text-warning",
  danger: "bg-destructive/10 text-destructive",
} as const;

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "olive",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  tone?: keyof typeof statTone;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="min-w-0">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="nums mt-2 truncate text-3xl font-extrabold text-foreground">{value}</p>
        {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
      <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", statTone[tone])}>
        <Icon className="size-6" strokeWidth={1.75} />
      </span>
    </div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}

export function Panel({
  icon: Icon,
  title,
  desc,
  action,
  children,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  desc?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card shadow-soft", className)}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
              <Icon className="size-5" strokeWidth={1.75} />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-foreground">{title}</h2>
            {desc && <p className="text-xs text-muted-foreground">{desc}</p>}
          </div>
        </div>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

export type Column<T> = { header: string; cell: (row: T) => ReactNode; className?: string };

export function DataTable<T>({
  icon,
  title,
  desc,
  columns,
  rows,
  rowKey,
  q,
  onSearch,
  searchText,
  placeholder = "بحث…",
  action,
}: {
  icon?: LucideIcon;
  title: string;
  desc?: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  q?: string | undefined;
  onSearch?: (value: string) => void;
  searchText?: (row: T) => string;
  placeholder?: string;
  action?: ReactNode;
}) {
  const term = (q ?? "").trim();
  const shown = term && searchText ? rows.filter((r) => searchText(r).includes(term)) : rows;
  return (
    <Panel
      {...(icon ? { icon } : {})}
      title={title}
      {...(desc ? { desc } : {})}
      action={
        <div className="flex flex-wrap items-center gap-2">
          {onSearch && (
            <label className="relative block">
              <span className="sr-only">{placeholder}</span>
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={q ?? ""}
                onChange={(e) => onSearch(e.target.value)}
                placeholder={placeholder}
                className="h-10 w-56 max-w-full rounded-xl border border-input bg-background ps-9 pe-3 text-sm outline-hidden focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25"
              />
            </label>
          )}
          {action}
        </div>
      }
    >
      <div className="-m-5 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="bg-muted/70 text-start text-xs text-muted-foreground">
              {columns.map((c) => (
                <th key={c.header} className="whitespace-nowrap px-5 py-3 text-start font-semibold">
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={rowKey(r)} className="border-t border-border transition-colors hover:bg-muted/40">
                {columns.map((c) => (
                  <td key={c.header} className={cn("px-5 py-3.5 align-middle", c.className)}>
                    {c.cell(r)}
                  </td>
                ))}
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-5 py-10 text-center text-muted-foreground">
                  لا توجد نتائج مطابقة للبحث
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export function Mono({ children }: { children: ReactNode }) {
  return (
    <span dir="ltr" className="nums inline-block text-xs font-bold text-primary">
      {children}
    </span>
  );
}

export function BarList({
  items,
  suffix = "",
}: {
  items: { label: string; value: number; sub?: string }[];
  suffix?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="grid gap-3">
      {items.map((i) => (
        <li key={i.label} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_auto] items-center gap-3 text-sm">
          <span className="truncate font-medium text-foreground">{i.label}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-accent">
            <span
              className="block h-full rounded-full bg-linear-to-l from-primary to-olive"
              style={{ width: `${(i.value / max) * 100}%` }}
            />
          </span>
          <span className="nums w-16 text-end font-bold text-foreground">
            {fmt(i.value)}
            {suffix}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Donut({
  segments,
  centerLabel,
}: {
  segments: { label: string; value: number; color: string }[];
  centerLabel: string;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const C = 2 * Math.PI * 42;
  let acc = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative size-40 shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r="42" fill="none" stroke="var(--muted)" strokeWidth="12" />
          {segments.map((s) => {
            const len = (s.value / total) * C;
            const el = (
              <circle
                key={s.label}
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke={s.color}
                strokeWidth="12"
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-acc}
              />
            );
            acc += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <span className="nums text-2xl font-extrabold text-foreground">{fmt(total)}</span>
          <span className="text-xs text-muted-foreground">{centerLabel}</span>
        </div>
      </div>
      <ul className="grid min-w-40 flex-1 gap-2.5 text-sm">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-muted-foreground">
              <span className="size-2.5 rounded-full" style={{ background: s.color }} />
              {s.label}
            </span>
            <span className="nums font-bold text-foreground">{fmt(s.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ColumnChart({
  data,
  aLabel,
  bLabel,
}: {
  data: { label: string; a: number; b: number }[];
  aLabel: string;
  bLabel: string;
}) {
  const max = Math.max(1, ...data.flatMap((d) => [d.a, d.b]));
  return (
    <div>
      <div className="mb-4 flex items-center gap-5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-primary" /> {aLabel}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-sand" /> {bLabel}
        </span>
      </div>
      <div className="flex h-56 items-end gap-3 border-b border-border">
        {data.map((d) => (
          <div key={d.label} className="flex h-full flex-1 items-end justify-center gap-1.5">
            <span
              className="w-full max-w-7 rounded-t-lg bg-primary"
              style={{ height: `${(d.a / max) * 100}%` }}
              title={`${aLabel}: ${fmt(d.a)}`}
            />
            <span
              className="w-full max-w-7 rounded-t-lg bg-sand"
              style={{ height: `${(d.b / max) * 100}%` }}
              title={`${bLabel}: ${fmt(d.b)}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3 text-center text-xs text-muted-foreground">
        {data.map((d) => (
          <span key={d.label} className="flex-1">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}
