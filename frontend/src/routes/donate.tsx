import { createFileRoute } from "@tanstack/react-router";
import { Check, ChevronDown, CreditCard, Heart, Landmark, Lock, ShieldCheck, Smartphone, Zap } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { z } from "zod";

import { demoNotice, fieldClass, IconTile, PageHero } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { campaigns, egp } from "@/lib/data";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/donate")({
  validateSearch: z.object({ campaign: z.string().optional() }),
  head: () => seo("تبرع الآن", "تبرع لجمعية أبناء الشورانية عبر InstaPay أو المحافظ الإلكترونية أو التحويل البنكي أو البطاقات."),
  component: Donate,
});

const amounts = [100, 300, 500, 1000, 2500, 5000];
const methods = [
  { id: "instapay", label: "InstaPay", desc: "تحويل لحظي", icon: Zap },
  { id: "wallet", label: "محفظة إلكترونية", desc: "فودافون كاش وغيرها", icon: Smartphone },
  { id: "bank", label: "تحويل بنكي", desc: "على حساب الجمعية", icon: Landmark },
  { id: "card", label: "بطاقة بنكية", desc: "ميزة · فيزا · ماستركارد", icon: CreditCard },
];

// الآية اللي بتظهر في الكارت على الجنب. لو عايزة تغيريها، غيّري النص واسم السورة هنا
const verse = {
  text: "وَمَا تُقَدِّمُوا لِأَنفُسِكُم مِّنْ خَيْرٍ تَجِدُوهُ عِندَ اللَّهِ",
  surah: "سورة البقرة · الآية 110",
};

// قائمة منسدلة بألوان الجمعية (اللون الأخضر الفاتح بدل الأزرق بتاع المتصفح)
function CampaignSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const current = campaigns.find((c) => c.id === value);

  // القفل لما تدوسي برّه القائمة
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const openList = () => {
    setActive(Math.max(0, campaigns.findIndex((c) => c.id === value)));
    setOpen(true);
  };
  const choose = (id: string) => {
    onChange(id);
    setOpen(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return openList();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + campaigns.length) % campaigns.length);
    } else if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      choose(campaigns[active].id);
    }
  };

  return (
    <div ref={box} className="relative" onKeyDown={onKeyDown}>
      <button
        type="button"
        aria-label="التبرع لصالح"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openList())}
        className={cn(fieldClass, "flex items-center justify-between gap-3 text-start", open && "border-ring ring-3 ring-ring/25")}
      >
        <span className="truncate">{current?.title}</span>
        <ChevronDown className={cn("size-5 shrink-0 text-muted-foreground transition-transform duration-300", open && "rotate-180")} />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute inset-x-0 z-30 mt-2 max-h-72 overflow-auto rounded-xl border border-border bg-card p-1.5 shadow-soft"
        >
          {campaigns.map((c, i) => (
            <li
              key={c.id}
              role="option"
              aria-selected={c.id === value}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(c.id)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-4 py-3 text-base transition-colors",
                i === active ? "bg-accent text-accent-foreground" : "text-foreground",
                c.id === value && "font-bold",
              )}
            >
              <span>{c.title}</span>
              {c.id === value && <Check className="size-4 shrink-0 text-primary" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Donate() {
  const { campaign } = Route.useSearch();
  const navigate = Route.useNavigate();
  const selected = campaigns.find((c) => c.id === campaign) ?? campaigns.find((c) => c.id === "general");
  const [amount, setAmount] = useState(300);
  const [method, setMethod] = useState("instapay");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    demoNotice(`تم تسجيل نيتك بالتبرع بمبلغ ${egp(amount)}`);
  };

  return (
    <SiteLayout>
      <PageHero icon={Heart} title="تبرع الآن" desc="اختر الحملة والمبلغ وطريقة الدفع. كل عملية تُسجَّل وتُراجَع قبل اعتمادها." />
      <section className="wrap grid gap-8 py-14 lg:grid-cols-[1.5fr_1fr]">
        <form onSubmit={onSubmit} className="grid gap-8 rounded-[2rem] border border-border bg-card p-6 shadow-soft sm:p-9">
          <fieldset>
            <legend className="mb-3 text-lg font-bold">1. مبلغ التبرع</legend>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {amounts.map((a) => (
                <button
                  type="button"
                  key={a}
                  aria-pressed={amount === a}
                  onClick={() => setAmount(a)}
                  className={cn(
                    "nums h-12 rounded-xl border text-base font-extrabold transition-colors",
                    amount === a ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-olive",
                  )}
                >
                  {a.toLocaleString("en-US")}
                </button>
              ))}
            </div>
            <label className="mt-4 grid gap-2 text-sm font-semibold">
              أو أدخل مبلغًا آخر (ج.م)
              <input
                type="number"
                min={10}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                className={cn(fieldClass, "nums max-w-xs")}
              />
            </label>
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-lg font-bold">2. التبرع لصالح</legend>
            <CampaignSelect
              value={selected?.id ?? ""}
              onChange={(id) => navigate({ to: ".", search: { campaign: id }, replace: true, resetScroll: false })}
            />
            {selected && <p className="mt-3 text-sm leading-7 text-muted-foreground">{selected.summary}</p>}
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-lg font-bold">3. طريقة الدفع</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {methods.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  aria-pressed={method === m.id}
                  onClick={() => setMethod(m.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border p-4 text-start transition-colors",
                    method === m.id ? "border-primary bg-accent" : "border-border hover:border-olive",
                  )}
                >
                  <IconTile icon={m.icon} className={cn("size-11", method === m.id && "bg-primary text-primary-foreground")} />
                  <span>
                    <span className="block text-sm font-bold">{m.label}</span>
                    <span className="text-xs text-muted-foreground">{m.desc}</span>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 text-lg font-bold">4. بياناتك (اختياري)</legend>
            <input name="name" placeholder="الاسم — أو اتركه فارغًا: فاعل خير" className={fieldClass} />
            <input name="phone" type="tel" placeholder="رقم الهاتف لإرسال التأكيد" className={fieldClass} />
          </fieldset>

          <Button type="submit" className="h-14 rounded-2xl text-lg font-extrabold">
            <Heart className="size-5 fill-current" /> تبرع بمبلغ {egp(amount)}
          </Button>
        </form>

        <aside className="grid h-fit gap-5">
          <figure className="rounded-[2rem] bg-primary-deep px-8 py-12 text-center text-primary-foreground shadow-soft">
            <blockquote className="text-3xl font-extrabold leading-[2] sm:text-4xl sm:leading-[2]">
              ﴿{verse.text}﴾
            </blockquote>
            <figcaption className="mt-6 text-base font-semibold text-[#e6c677]">{verse.surah}</figcaption>
          </figure>
          <div className="rounded-[2rem] bg-secondary p-6">
            <ul className="grid gap-4 text-sm leading-7 text-secondary-foreground">
              <li className="flex gap-3">
                <ShieldCheck className="mt-1 size-5 shrink-0 text-success" /> تُعتمد العملية داخل النظام بعد التحقق من نجاح الدفع
              </li>
              <li className="flex gap-3">
                <Lock className="mt-1 size-5 shrink-0 text-success" /> الدفع الإلكتروني غير مفعَّل بعد في هذه النسخة
              </li>
            </ul>
          </div>
        </aside>
      </section>
    </SiteLayout>
  );
}
