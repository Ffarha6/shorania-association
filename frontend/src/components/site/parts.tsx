import { Link } from "@tanstack/react-router";
import { ArrowLeft, Heart, Send, Users, type LucideIcon } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { toast } from "sonner";

import logo from "@/assets/original-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { egp, fmt, pct, type Campaign } from "@/lib/data";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={logo.url}
      alt="شعار جمعية أبناء الشورانية للتنمية"
      width={400}
      height={400}
      className={cn("size-12 object-contain", className)}
    />
  );
}

export function IconTile({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground",
        className,
      )}
    >
      <Icon className="size-6" strokeWidth={1.75} />
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  desc,
  center,
  action,
}: {
  eyebrow?: string;
  title: string;
  desc?: string;
  center?: boolean;
  action?: ReactNode;
}) {
  // اسم القسم هو العنوان الكبير، وتحته الجملة بلون دهبي هادي
  return (
    <div
      className={cn(
        "mb-10 flex flex-wrap items-end justify-between gap-4",
        center && "flex-col items-center text-center",
      )}
    >
      <div className={cn("max-w-2xl", center && "mx-auto")}>
        <h2 className="text-4xl font-extrabold leading-snug text-primary md:text-5xl md:leading-snug">
          {eyebrow ?? title}
        </h2>
        {eyebrow && <h3 className="mt-2 text-xl font-semibold leading-relaxed text-[#8a6a1f] md:text-2xl md:leading-relaxed">{title}</h3>}
        {desc && <p className="mt-4 text-base leading-8 text-muted-foreground md:text-lg md:leading-9">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHero({ icon, title, desc }: { icon: LucideIcon; title: string; desc: string }) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-secondary/60">
      {/* حركة دخول خفيفة: الأيقونة تظهر أولًا، وبعدها العنوان، وبعدها الجملة.
          لو عايزاها أبطأ أو أسرع غيّري الأرقام اللي بالثواني (.6s) */}
      <style>{`
        @keyframes ph-pop { from { opacity: 0; transform: scale(.6) rotate(-12deg); } to { opacity: 1; transform: none; } }
        @keyframes ph-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: no-preference) {
          .ph-icon { animation: ph-pop .6s cubic-bezier(.22, 1, .36, 1) both; }
          .ph-title { animation: ph-rise .6s ease-out .1s both; }
          .ph-desc { animation: ph-rise .6s ease-out .25s both; }
        }
      `}</style>
      {/* دواير باهتة للزخرفة */}
      <span aria-hidden className="pointer-events-none absolute -start-16 -top-24 size-64 rounded-full bg-primary/[0.07]" />
      <span aria-hidden className="pointer-events-none absolute -bottom-28 end-1/4 size-60 rounded-full bg-primary/[0.05]" />
      <div className="wrap relative flex flex-col gap-4 py-7 md:flex-row md:items-center md:gap-5 md:py-9">
        <div className="ph-icon shrink-0">
          <IconTile
            icon={icon}
            className="size-14 rounded-2xl bg-linear-to-br from-primary to-[rgb(14_77_49)] text-primary-foreground shadow-[0_10px_20px_rgb(22_120_78/0.3),inset_0_1px_0_rgb(255_255_255/0.25)] md:size-16 md:rounded-3xl"
          />
        </div>
        <div className="min-w-0">
          <h1 className="ph-title text-3xl font-extrabold text-primary md:text-4xl md:leading-tight">{title}</h1>
          <p className="ph-desc mt-2 max-w-2xl text-base leading-8 text-muted-foreground">{desc}</p>
        </div>
      </div>
    </section>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div
      className={cn("h-2.5 w-full overflow-hidden rounded-full bg-accent", className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full bg-linear-to-l from-primary to-olive" style={{ width: `${value}%` }} />
    </div>
  );
}

export function CampaignCard({ c }: { c: Campaign }) {
  const p = c.goal && c.raised !== null ? pct(c.raised, c.goal) : null;
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-transform duration-300 hover:-translate-y-1">
      <Link to="/campaigns/$id" params={{ id: c.id }} className="group/img relative block overflow-hidden">
        <img
          src={c.image}
          alt={c.title}
          loading="lazy"
          width={1200}
          height={800}
          className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* طبقة خضرا فاتحة شفافة بتظهر لما الماوس يقف على الصورة.
            لو عايزاها أفتح أو أغمق غيّري الأرقام الأخيرة (من 0 لـ 1) في from و to */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-linear-to-t from-[rgb(22_120_78/0.55)] to-[rgb(134_214_164/0.25)] opacity-0 transition-opacity duration-500 group-hover/img:opacity-100"
        >
          <span className="translate-y-4 rounded-full bg-white/90 px-5 py-1.5 text-sm font-extrabold text-primary opacity-0 transition-all duration-500 group-hover/img:translate-y-0 group-hover/img:opacity-100">
            عرض الحملة
          </span>
        </span>
        <span className="absolute start-4 top-4 z-20 rounded-full bg-background/95 px-3 py-1 text-xs font-bold text-primary">
          {c.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-bold text-foreground">
          <Link to="/campaigns/$id" params={{ id: c.id }} className="hover:text-primary">
            {c.title}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-7 text-muted-foreground">{c.summary}</p>
        <div className="mt-5">
          {p !== null && c.goal ? (
            <>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="nums font-bold text-primary">{p}%</span>
                <span className="text-muted-foreground">
                  الهدف <span className="nums font-semibold text-foreground">{egp(c.goal)}</span>
                </span>
              </div>
              <ProgressBar value={p} />
            </>
          ) : (
            <p className="rounded-xl bg-secondary px-3 py-2 text-xs text-secondary-foreground">تبرع مفتوح بدون هدف محدد</p>
          )}
          <div className="mt-4 flex items-center justify-between gap-3">
            {c.raised !== null && (
              <div className="text-sm">
                <p className="text-xs text-muted-foreground">تم جمع</p>
                <p className="nums text-lg font-extrabold text-foreground">{egp(c.raised)}</p>
              </div>
            )}
            {c.donors !== null && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="size-3.5" /> {fmt(c.donors)} متبرع
              </span>
            )}
          </div>
          <Button asChild className="mt-4 h-11 w-full rounded-xl text-base font-bold">
            <Link to="/donate" search={{ campaign: c.id }}>
              <Heart className="size-4" /> تبرع الآن
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

export function MoreLink({ children, ...props }: React.ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className="inline-flex items-center gap-2 text-sm font-bold text-primary underline-offset-4 hover:underline"
    >
      {children as ReactNode}
      <ArrowLeft className="size-4" />
    </Link>
  );
}

/* ---------- Demo form (no saving yet) ---------- */
export type Field = {
  name: string;
  label: string;
  type?: "text" | "tel" | "email" | "number" | "textarea" | "select" | "file";
  options?: readonly string[];
  placeholder?: string;
  full?: boolean;
  required?: boolean;
};

export const fieldClass =
  "h-12 w-full rounded-xl border border-input bg-background px-4 text-base text-foreground outline-hidden transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25";

export function demoNotice(_context?: string) {
  toast.info("لم يتم الإرسال", {
    description: "الإرسال الإلكتروني غير متاح حاليًا، ولم تُرسل بياناتك. يُرجى التواصل مع الجمعية مباشرة.",
  });
}

export function DemoForm({
  fields,
  submitLabel,
  successMessage,
}: {
  fields: Field[];
  submitLabel: string;
  successMessage: string;
}) {
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    demoNotice(successMessage);
    e.currentTarget.reset();
  };
  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.name} className={cn("grid gap-2", f.full && "sm:col-span-2")}>
          <Label htmlFor={f.name} className="text-sm font-semibold">
            {f.label}
            {f.required !== false && <span className="text-destructive"> *</span>}
          </Label>
          {f.type === "textarea" ? (
            <Textarea
              id={f.name}
              name={f.name}
              required={f.required !== false}
              placeholder={f.placeholder}
              className="min-h-28 rounded-xl px-4 py-3 text-base"
            />
          ) : f.type === "select" ? (
            <select id={f.name} name={f.name} required={f.required !== false} defaultValue="" className={fieldClass}>
              <option value="" disabled>
                اختر…
              </option>
              {f.options?.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : (
            <Input
              id={f.name}
              name={f.name}
              type={f.type ?? "text"}
              required={f.required !== false && f.type !== "file"}
              placeholder={f.placeholder}
              className={cn(fieldClass, f.type === "file" && "h-auto py-2.5 text-sm")}
            />
          )}
        </div>
      ))}
      <div className="sm:col-span-2">
        <Button type="submit" className="h-12 rounded-xl px-8 text-base font-bold">
          <Send className="size-4" /> {submitLabel}
        </Button>
      </div>
    </form>
  );
}