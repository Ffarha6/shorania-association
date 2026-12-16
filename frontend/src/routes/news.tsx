import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Newspaper } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { PageHero } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { news } from "@/lib/data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/news")({
  head: () => seo("الأخبار والأنشطة", "آخر أخبار وإعلانات وأنشطة جمعية أبناء الشورانية للتنمية."),
  component: News,
});

/* ---------- ظهور الكارت أثناء السكرول ----------
   كل كارت يطلع من تحت بنعومة لما يدخل الشاشة، والكروت اللي في نفس الصف
   تطلع واحدة ورا التانية.
   - أبطأ/أسرع: غيّري REVEAL_MS
   - التتابع بين الكروت: غيّري REVEAL_STAGGER */
const REVEAL_MS = 700;
const REVEAL_STAGGER = 110;

function Reveal({ index, children }: { index: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`h-full transition-all ease-out ${shown ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"}`}
      style={{ transitionDuration: `${REVEAL_MS}ms`, transitionDelay: shown ? `${(index % 3) * REVEAL_STAGGER}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}

function News() {
  return (
    <SiteLayout>
      <PageHero icon={Newspaper} title="الأخبار والأنشطة" desc="إعلانات الجمعية، تغطيات الفعاليات، وقصص النجاح." />
      <section className="wrap grid gap-6 py-10 md:grid-cols-2 lg:grid-cols-3">
        {news.map((n, i) => (
          <Reveal key={n.id} index={i}>
            <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-[0_18px_40px_rgb(22_120_78/0.18)]">
              {/* خط أخضر بيتمدد من النص فوق لما الماوس يقف */}
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 z-20 h-1 origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100"
              />

              <div className="relative overflow-hidden">
                <img
                  src={n.image}
                  alt={n.imageAlt ?? ""}
                  width={1200}
                  height={800}
                  {...(i < 3 ? {} : { loading: "lazy" as const })}
                  className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                {/* طبقة خضرا خفيفة بتظهر لما الماوس يقف على الكارت */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-linear-to-t from-[rgb(22_120_78/0.45)] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
                <span className="absolute start-4 top-4 z-10 rounded-full bg-primary px-3.5 py-1 text-xs font-extrabold text-primary-foreground shadow-[0_6px_14px_rgb(22_120_78/0.35)]">
                  {n.category}
                </span>
              </div>

              <div className="relative flex flex-1 flex-col p-6">
                {/* أيقونة كبيرة باهتة جدًا في الزاوية كزخرفة */}
                <Newspaper
                  aria-hidden
                  className="pointer-events-none absolute -bottom-6 -start-6 size-28 -rotate-12 text-primary/[0.06] transition-all duration-500 group-hover:scale-110 group-hover:text-primary/[0.12]"
                />
                {n.date && (
                  <p className="relative inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <span className="grid size-7 place-items-center rounded-lg bg-accent text-primary">
                      <CalendarDays className="size-3.5" />
                    </span>
                    <span className="nums">{n.date}</span>
                  </p>
                )}
                <h2 className="relative mt-3 text-lg font-extrabold leading-8 transition-colors duration-300 group-hover:text-primary">{n.title}</h2>
                <p className="relative mt-2 line-clamp-3 text-sm leading-7 text-muted-foreground">{n.excerpt}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </section>
    </SiteLayout>
  );
}