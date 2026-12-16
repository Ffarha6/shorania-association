import { createFileRoute } from "@tanstack/react-router";
import { MapPin, MapPinned } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import hamletsBg from "@/assets/Desert Oasis Waterscape.png";
import { SiteLayout } from "@/components/site/SiteLayout";
import { fmt, hamlets, totals } from "@/lib/data";
import { useScrollReveal } from "@/lib/reveal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/hamlets")({
  head: () => seo("نجوع الشورانية", "توزيع الأسر المستحقة المسجَّلة لدى جمعية أبناء الشورانية على نجوع الشورانية."),
  component: Hamlets,
});

type Hamlet = (typeof hamlets)[number];

// كارت النجع: الشريط بيتملي بحركة لما الكارت يدخل الشاشة، وبيتكرر كل مرة ترجعي له
function HamletCard({ h, rank, max, total }: { h: Hamlet; rank: number; max: number; total: number }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setShown(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const width = (h.families / max) * 100;
  const share = Math.round((h.families / total) * 100);

  return (
    <article
      ref={ref}
      className="group relative overflow-hidden rounded-3xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-[0_18px_40px_rgb(22_120_78/0.18)]"
    >
      {/* خط أخضر بيتمدد من النص فوق لما الماوس يقف */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-1 origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100"
      />
      {/* أيقونة كبيرة باهتة في الزاوية كزخرفة */}
      <MapPin
        aria-hidden
        className="pointer-events-none absolute -bottom-7 -start-7 size-28 -rotate-12 text-primary/[0.06] transition-all duration-500 group-hover:scale-110 group-hover:text-primary/[0.12]"
      />
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-primary to-[rgb(14_77_49)] text-primary-foreground shadow-[0_10px_20px_rgb(22_120_78/0.3),inset_0_1px_0_rgb(255_255_255/0.25)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
            <MapPin className="size-6" />
          </span>
          <h2 className="truncate text-lg font-extrabold">{h.name}</h2>
        </div>
        <span className="nums text-3xl font-extrabold text-accent transition-colors duration-300 group-hover:text-primary/30">
          {String(rank).padStart(2, "0")}
        </span>
      </div>
      <div className="relative mt-5 flex items-end justify-between">
        <p>
          <span className="nums text-4xl font-extrabold text-primary">{fmt(h.families)}</span>
          <span className="ms-1.5 text-sm text-muted-foreground">أسرة</span>
        </p>
        <span className="nums text-sm font-bold text-olive">{share}%</span>
      </div>
      <span className="relative mt-3 block h-2.5 overflow-hidden rounded-full bg-accent">
        <span
          className="block h-full rounded-full bg-linear-to-l from-primary to-olive"
          style={{
            width: shown ? `${width}%` : "0%",
            transition: "width 900ms cubic-bezier(0.22, 1, 0.36, 1)",
            transitionDelay: `${(rank % 3) * 120}ms`,
          }}
        />
      </span>
    </article>
  );
}

function Hamlets() {
  useScrollReveal();
  const sorted = [...hamlets].sort((a, b) => b.families - a.families);
  const max = Math.max(...hamlets.map((h) => h.families), 1);
  const total = hamlets.reduce((sum, h) => sum + h.families, 0) || 1;

  return (
    <SiteLayout>
      {/* البانر: صورة النيل والنخيل، والعنوان فوقها */}
      <section className="relative overflow-hidden border-b border-border bg-secondary/60">
        <style>{`
          @keyframes hm-pop { from { opacity: 0; transform: scale(.6) rotate(-12deg); } to { opacity: 1; transform: none; } }
          @keyframes hm-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
          @media (prefers-reduced-motion: no-preference) {
            .hm-icon { animation: hm-pop .6s cubic-bezier(.22, 1, .36, 1) both; }
            .hm-title { animation: hm-rise .6s ease-out .1s both; }
            .hm-sub { animation: hm-rise .6s ease-out .25s both; }
            .hm-total { animation: hm-rise .6s ease-out .35s both; }
          }
        `}</style>
        <img
          src={hamletsBg}
          alt=""
          aria-hidden
          className="absolute inset-0 size-full object-cover object-bottom"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
        {/* طبقة فاتحة فوق الصورة عشان العنوان يتقري. لو عايزة الصورة تبان أكتر قلّلي الأرقام */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(250_247_240/0.82),rgb(250_247_240/0.45)_60%,rgb(250_247_240/0.3))]"
        />
        <div className="wrap relative flex flex-col gap-5 py-10 md:flex-row md:items-center md:justify-between md:py-16">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-5">
            <div className="hm-icon shrink-0">
              <span className="grid size-14 place-items-center rounded-2xl bg-linear-to-br from-primary to-[rgb(14_77_49)] text-primary-foreground shadow-[0_10px_20px_rgb(22_120_78/0.3),inset_0_1px_0_rgb(255_255_255/0.25)] md:size-16 md:rounded-3xl">
                <MapPinned className="size-7 md:size-8" />
              </span>
            </div>
            <div>
              <h1 className="hm-title text-4xl font-extrabold text-primary md:text-5xl md:leading-tight">نجوع الشورانية</h1>
              <p className="hm-sub mt-1 text-xl font-semibold text-[#8a6a1f] md:text-2xl">أسرنا المستحقة في كل نجع</p>
            </div>
          </div>
          <div className="hm-total text-center md:text-end">
            <p className="nums text-5xl font-extrabold leading-none text-primary">{fmt(totals.families)}</p>
            <p className="mt-1 text-sm font-semibold text-foreground/80">أسرة مستحقة</p>
          </div>
        </div>
      </section>

      <section className="wrap py-12">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((h, i) => (
            <HamletCard key={h.id} h={h} rank={i + 1} max={max} total={total} />
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}