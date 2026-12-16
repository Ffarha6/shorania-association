import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  HandHeart,
  Heart,
  HeartHandshake,
  MapPin,
  Package,
  ShieldCheck,
  Sprout,
  Target,
  UserPlus,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import town from "@/assets/original-dashboard.png.asset.json";
import { CampaignCard, IconTile, MoreLink, ProgressBar, SectionHeading } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import {
  campaigns,
  egp,
  fmt,
  hamlets,
  images,
  news,
  pct,
  quranProgram,
  services,
  totals,
} from "@/lib/data";
import { seo } from "@/lib/seo";
import hamletsBg from "@/assets/Desert Oasis Waterscape.png";
import emblem from "@/assets/Unity Hands Association Emblem.png";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () =>
    seo(
      "الرئيسية",
      "جمعية أبناء الشورانية للتنمية: دعم الأسر المستحقة، علاج المرضى، تحفيظ القرآن الكريم وحملات موسمية في الشورانية ونجوعها.",
    ),
  component: Index,
});

/* ---------- أنيميشن الظهور أثناء السكرول ----------
   كل عنصر في كل قسم (بعد الـ hero) يطلع بحركة واضحة لما يدخل الشاشة،
   ويستخبى لما يخرج منها، فيطلع تاني كل مرة ترجعي له (حتى لو سكرولتي بسرعة).
   - أبطأ/أسرع: غيّري REVEAL_DURATION
   - التتابع بين العناصر: غيّري REVEAL_STAGGER
   - مسافة الطلوع (كل ما كبرت الحركة بانت أكتر): غيّري REVEAL_DISTANCE */
const REVEAL_DURATION = 600; // مدة حركة العنصر الواحد (بالميلي ثانية)
const REVEAL_STAGGER = 80; // الفرق بين ظهور كل عنصر والتاني
const REVEAL_DISTANCE = 48; // المسافة اللي بيطلع منها العنصر (بكسل)

// العنصر اللي له خلفية أو إطار أو حواف مدوّرة نحرّكه كله كوحدة،
// وأي حاوية عادية نفتحها ونحرّك اللي جواها واحد واحد
function isVisualBox(el: HTMLElement) {
  return Array.from(el.classList).some((c) => /^(bg-|border|rounded|shadow)/.test(c));
}

function collectRevealTargets(parent: HTMLElement, out: HTMLElement[], depth: number) {
  for (const child of Array.from(parent.children) as HTMLElement[]) {
    const tag = child.tagName;
    if (tag === "STYLE" || tag === "SCRIPT") continue;
    // الطبقات الزخرفية (زي صورة الخلفية) ما بتتحركش
    if (child.dataset.revealSkip !== undefined) continue;
    // الشريط المتحرك يتحرّك كله كوحدة واحدة
    if (child.dataset.revealWhole !== undefined) {
      out.push(child);
      continue;
    }
    const canSplit =
      depth < 4 && (tag === "DIV" || tag === "UL" || tag === "DL") && !isVisualBox(child) && child.children.length > 0;
    if (canSplit) collectRevealTargets(child, out, depth + 1);
    else out.push(child);
  }
}

function useScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // أول قسم هو الـ hero، سيبه زي ما هو
    const sections = Array.from(document.querySelectorAll("section")).slice(1) as HTMLElement[];
    const items: { el: HTMLElement; delay: number; shown: boolean; timer?: number }[] = [];

    for (const section of sections) {
      const list: HTMLElement[] = [];
      collectRevealTargets(section, list, 0);
      list.forEach((el, i) => items.push({ el, delay: Math.min(i, 6) * REVEAL_STAGGER, shown: false }));
    }

    // إخفاء فوري (بدون حركة) عشان العنصر يكون جاهز يطلع
    const hide = (it: (typeof items)[number]) => {
      if (it.timer !== undefined) window.clearTimeout(it.timer);
      it.timer = undefined;
      it.shown = false;
      it.el.style.transition = "none";
      it.el.style.transitionDelay = "0ms";
      it.el.style.opacity = "0";
      it.el.style.transform = `translateY(${REVEAL_DISTANCE}px) scale(0.96)`;
    };
    // بعد الحركة نشيل الستايل عشان تأثيرات الـ hover بتاعة الكروت ترجع تشتغل
    const clear = (el: HTMLElement) => {
      el.style.opacity = "";
      el.style.transform = "";
      el.style.transition = "";
      el.style.transitionDelay = "";
    };
    const show = (it: (typeof items)[number]) => {
      it.shown = true;
      const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
      it.el.style.transition = `opacity ${REVEAL_DURATION}ms ease-out, transform ${REVEAL_DURATION}ms ${ease}`;
      it.el.style.transitionDelay = `${it.delay}ms`;
      it.el.style.opacity = "1";
      it.el.style.transform = "none";
      it.timer = window.setTimeout(() => clear(it.el), REVEAL_DURATION + it.delay + 100);
    };

    // بنفحص مكان كل عنصر مع كل سكرول، فالحركة بتشتغل حتى لو السكرول سريع جدًا
    const check = () => {
      const vh = window.innerHeight;
      for (const it of items) {
        const r = it.el.getBoundingClientRect();
        if (!it.shown) {
          if (r.top < vh * 0.92 && r.bottom > 0) show(it);
        } else if (r.top > vh + 80 || r.bottom < -80) {
          hide(it);
        }
      }
    };

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        check();
      });
    };

    items.forEach(hide);
    raf = requestAnimationFrame(() => {
      raf = 0;
      check();
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      items.forEach((it) => {
        if (it.timer !== undefined) window.clearTimeout(it.timer);
        clear(it.el);
      });
    };
  }, []);
}

// صور الإعلانات اللي هتقلب بعد الصورة الأساسية (فاضية دلوقتي).
// لما تحبي تضيفي صورة: حطيها في public/ads واكتبي سطر زي ده بين القوسين:
// { src: "/ads/ad1.jpg", alt: "اسم الإعلان", to: "/campaigns" },
const ads: { src: string; alt: string; to: "/campaigns" | "/donate" | "/quran" | "/request-help" }[] = [];

const SLIDE_SECONDS = 6;

function Hero() {
  const [active, setActive] = useState(0);
  const count = ads.length + 1;

  useEffect(() => {
    if (count < 2) return;
    const timer = setTimeout(() => setActive((active + 1) % count), SLIDE_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [active, count]);

  const slide = (i: number) =>
    `absolute inset-0 transition-opacity duration-700 ${i === active ? "opacity-100" : "pointer-events-none invisible opacity-0"}`;

  return (
    <section className="relative h-[42rem] overflow-hidden text-white lg:h-[clamp(36rem,calc(100svh-6rem),48rem)]">
      {/* الشريحة الأولى: الصورة الأساسية والكلام فوقها */}
      <div className={slide(0)}>
        <img
          src={town.url}
          alt="معدية نيلية أمام قرية الشورانية"
          fetchPriority="high"
          width={1672}
          height={941}
          className="absolute inset-0 size-full object-cover"
        />
        {/* تدريج ناعم بلون أخضر غامق: خفيف على الصورة كلها ويزيد ناحية الكلام.
            لو عايزاه أفتح أو أغمق غيّري الأرقام اللي بعد الشرطة المايلة (من 0 لـ 1) */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(3_32_24/0.88)_0%,rgb(3_32_24/0.74)_40%,rgb(3_32_24/0.55)_62%,rgb(3_32_24/0.22)_82%,rgb(3_32_24/0.1)_100%)] lg:bg-[linear-gradient(to_left,rgb(3_32_24/0.82)_0%,rgb(3_32_24/0.7)_25%,rgb(3_32_24/0.52)_45%,rgb(3_32_24/0.24)_65%,rgb(3_32_24/0.1)_85%,rgb(3_32_24/0.1)_100%)]"
        />
        <div className="wrap relative flex h-full flex-col justify-end pb-24 lg:justify-center lg:pb-14">
          <div className="max-w-xl [text-shadow:0_2px_10px_rgb(0_0_0/0.45)]">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-sm font-bold backdrop-blur-sm">
              <Sprout className="size-4" /> معًا من أجل مجتمع أفضل
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.35] sm:text-5xl sm:leading-[1.35]">
              جمعية أبناء الشورانية
              <span className="block">للتنمية</span>
            </h1>
            <p className="mt-3 text-lg font-bold leading-9 text-white sm:text-2xl sm:leading-10 [text-shadow:0_1px_3px_rgb(0_0_0/0.75),0_2px_14px_rgb(0_0_0/0.6)]">
              نسعى لخدمة أهلنا ودعم الأسر المستحقة ونشر الخير من خلال مبادرات تنموية وإنسانية منظَّمة وشفافة
            </p>
            <div className="mt-5 flex flex-wrap gap-3 [text-shadow:none]">
              <Button asChild className="h-12 rounded-full border border-white/40 px-6 text-base font-extrabold">
                <Link to="/donate">
                  <Heart className="size-5 fill-current" /> تبرع الآن
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-full border-transparent bg-white px-6 text-base font-bold text-primary">
                <Link to="/request-help">
                  <HandHeart className="size-5" /> اطلب مساعدة
                </Link>
              </Button>
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs font-semibold sm:text-sm">
              <ShieldCheck className="size-4 shrink-0" /> كل تبرع يُسجَّل ويُتابَع حتى وصوله لمستحقيه
            </p>
          </div>
        </div>
      </div>

      {/* الإعلانات: الصورة كاملة من غير قص ومن غير كلام فوقها */}
      {ads.map((ad, i) => (
        <Link key={ad.alt} to={ad.to} className={slide(i + 1)}>
          <img src={ad.src} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover blur-xl" />
          <img src={ad.src} alt={ad.alt} className="relative size-full object-contain pb-14" />
        </Link>
      ))}

      {/* نقط التنقل بين الصور */}
      {count > 1 && (
      <div className="absolute inset-x-0 bottom-16 z-10 flex justify-center">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`الصورة ${i + 1}`}
            aria-current={i === active}
            className="p-1.5"
          >
            <span className={`block h-2.5 rounded-full bg-white shadow-md transition-all ${i === active ? "w-8" : "w-2.5 opacity-70"}`} />
          </button>
        ))}
      </div>
      )}
    </section>
  );
}

const heroStats = [
  { icon: MapPin, value: 14, from: 0, label: "نجع نخدمه", format: fmt },
  { icon: HeartHandshake, value: totals.families, from: 0, label: "أسرة مستحقة", format: fmt },
  { icon: Users, value: 2016, from: 1990, label: "سنة التأسيس", format: String },
  { icon: BookOpen, value: 2, from: 0, label: "محفّظين للقرآن", format: fmt },
];

function StatsBar() {
  const ref = useRef<HTMLDListElement>(null);
  const [progress, setProgress] = useState(0);
  const [seen, setSeen] = useState(false);

  // العد يبدأ أول ما الشريط يظهر على الشاشة
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setSeen(true);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setProgress(1);
      const begin = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - begin) / 2000, 1);
        setProgress(1 - (1 - t) ** 3);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="wrap relative z-10 -mt-14">
      <style>{`
        @keyframes stat-rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
        @keyframes stat-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @media (prefers-reduced-motion: no-preference) {
          .stat-in { animation: stat-rise .7s ease-out both; }
          .stat-icon { animation: stat-float 2.8s ease-in-out infinite; }
        }
      `}</style>
      <dl ref={ref} className="grid grid-cols-2 gap-y-2 rounded-3xl border border-border bg-card p-3 shadow-soft lg:grid-cols-4 lg:divide-x lg:divide-border lg:py-5">
        {heroStats.map((s, i) => (
          <div key={s.label} className={`flex items-center gap-3 p-2 lg:justify-center ${seen ? "stat-in" : ""}`} style={{ animationDelay: `${i * 150}ms` }}>
            <div className="stat-icon" style={{ animationDelay: `${i * 350}ms` }}>
              <IconTile icon={s.icon} className="size-11 sm:size-12" />
            </div>
            <div className="min-w-0">
              <dd className="nums text-2xl font-extrabold text-primary sm:text-3xl">{s.format(Math.round(s.from + (s.value - s.from) * progress))}</dd>
              <dt className="text-xs font-semibold text-muted-foreground sm:text-sm">{s.label}</dt>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ---------- سلايدر الحملات ----------
   بيتحرك لوحده كل كام ثانية، وبيقف لما الماوس (أو الصباع) يقف عليه.
   فيه أسهم ونقط تحت للتنقل بإيدك، وعلى الموبايل تقدري تسحبي بالصباع.
   - سرعة التحرك التلقائي: غيّري CAMPAIGN_AUTO_MS (بالميلي ثانية، كل ما كبر الرقم بقى أبطأ) */
const CAMPAIGN_AUTO_MS = 1500;

// عدد الكروت الظاهرة: 3 على الشاشات الكبيرة، 2 على المتوسطة، 1 على الموبايل
function useCampaignsPerView() {
  const [n, setN] = useState(3);
  useEffect(() => {
    const calc = () => setN(window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);
  return n;
}

function CampaignSlider() {
  const perView = useCampaignsPerView();
  // لو عدد الحملات أقل من الكروت الظاهرة، نكررها عشان الحركة تفضل شغالة
  const base = Array.from({ length: Math.max(1, Math.ceil(perView / campaigns.length)) }, () => campaigns).flat();
  const n = base.length;
  // بنضيف نسخة من أول كروت في الآخر، عشان اللفة تكمل من غير قطع
  const slides = [...base, ...base.slice(0, perView)];

  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const goTo = (i: number) => {
    setAnimate(true);
    setIndex(i);
  };
  const next = () => goTo(index + 1);
  const prev = () => {
    if (index > 0) return goTo(index - 1);
    // من الأول نقفز للآخر من غير حركة، وبعدين نرجع خطوة بحركة
    setAnimate(false);
    setIndex(n);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setAnimate(true);
        setIndex(n - 1);
      }),
    );
  };

  // لو عدد الكروت الظاهرة اتغير (تغيير حجم الشاشة) نبدأ من الأول
  useEffect(() => {
    setAnimate(false);
    setIndex(0);
  }, [n, perView]);

  // لما نوصل لنسخة الأول، نرجع للأول من غير ما حد يحس
  useEffect(() => {
    if (index < n) return;
    const t = setTimeout(() => {
      setAnimate(false);
      setIndex(index - n);
    }, 660);
    return () => clearTimeout(t);
  }, [index, n]);

  // التحرك التلقائي
  useEffect(() => {
    if (paused || index >= n) return;
    const timer = setTimeout(() => {
      setAnimate(true);
      setIndex(index + 1);
    }, CAMPAIGN_AUTO_MS);
    return () => clearTimeout(timer);
  }, [index, n, paused]);

  const active = index % n;
  const arrow =
    "absolute top-[36%] z-30 grid size-11 place-items-center rounded-full border border-border bg-background text-primary shadow-soft transition-colors hover:bg-primary hover:text-primary-foreground";

  return (
    <div
      data-reveal-whole
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="-mx-3 overflow-hidden pb-6 pt-2"
        onTouchStart={(e) => {
          setPaused(true);
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          touchX.current = null;
          setPaused(false);
          if (start === null) return;
          const dx = e.changedTouches[0].clientX - start;
          if (dx < -40) next();
          else if (dx > 40) prev();
        }}
      >
        <div
          className={`flex ${animate ? "transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)]" : ""}`}
          style={{ transform: `translateX(${index * (100 / perView)}%)` }}
        >
          {slides.map((c, i) => (
            <div
              key={`${c.id}-${i}`}
              aria-hidden={i >= n}
              className="flex shrink-0 px-3 [&>article]:w-full"
              style={{ flexBasis: `${100 / perView}%` }}
            >
              <CampaignCard c={c} />
            </div>
          ))}
        </div>
      </div>

      {n > 1 && (
        <>
          <button type="button" onClick={prev} aria-label="الحملة السابقة" className={`${arrow} -start-2 sm:-start-5`}>
            <ChevronRight className="size-5" />
          </button>
          <button type="button" onClick={next} aria-label="الحملة التالية" className={`${arrow} -end-2 sm:-end-5`}>
            <ChevronLeft className="size-5" />
          </button>
          <div className="mt-2 flex justify-center gap-2">
            {Array.from({ length: n }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`الحملة ${i + 1}`}
                aria-current={i === active}
                className={`h-2.5 rounded-full transition-all duration-300 ${i === active ? "w-7 bg-primary" : "w-2.5 bg-primary/25 hover:bg-primary/50"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// صورة خلفية قسم النجوع (من فولدر assets)
const HAMLETS_BG = hamletsBg;

/* ---------- فقاعات النجوع ----------
   كل نجع دايرة بيضا مائلة للأخضر الفاتح، حواليها حد أخضر بلون الجمعية،
   أكبر 3 نجوع حدهم دهبي.
   كل الدواير بتطفو لفوق وتحت بحركة هادية (كل واحدة بتوقيت مختلف)،
   ولما الماوس يقف على دايرة بتتملي بالأخضر ويتحول الكلام للأبيض.
   - سرعة الطفو: غيّري HB_FLOAT_BASE (بالثواني، كل ما كبر بقت أبطأ) */
const HB_FLOAT_BASE = 4.5;

function HamletBubbles() {
  const max = Math.max(...hamlets.map((h) => h.families), 1);
  const hash = (id: string) => (parseInt(id.replace(/\D/g, ""), 10) * 7919) % 101;
  const rows = [...hamlets].sort((a, b) => hash(a.id) - hash(b.id));
  const top3 = new Set([...hamlets].sort((a, b) => b.families - a.families).slice(0, 3).map((h) => h.id));
  const offsets = [0, 26, -14, 34, -22, 12, 30, -8, 22, -26, 8];

  return (
    <>
      <style>{`
        @keyframes hb-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes hb-pulse { 0% { transform: scale(1); opacity: .55; } 100% { transform: scale(1.28); opacity: 0; } }
        @media (prefers-reduced-motion: no-preference) {
          .hb-float { animation: hb-float var(--hb-dur, 4.5s) ease-in-out infinite; animation-delay: var(--hb-delay, 0s); }
          .hb-pulse { animation: hb-pulse 3s ease-out infinite; animation-delay: var(--hb-delay, 0s); }
        }
      `}</style>
      <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
        {rows.map((h, i) => {
          const d = Math.round(96 + 84 * Math.sqrt(h.families / max));
          const big = top3.has(h.id);
          return (
            <li
              key={h.id}
              style={{ width: d, height: d, top: offsets[i % offsets.length] }}
              className="relative shrink-0 rounded-full transition-transform duration-300 hover:z-10 hover:scale-110"
            >
              <div
                className="hb-float size-full"
                style={
                  {
                    "--hb-dur": `${HB_FLOAT_BASE + (i % 4) * 0.6}s`,
                    "--hb-delay": `${-(i * 0.9)}s`,
                  } as React.CSSProperties
                }
              >
                {/* موجة هادية بتتوسع حوالين أكبر 3 نجوع */}
                {big && (
                  <span
                    aria-hidden
                    className="hb-pulse pointer-events-none absolute inset-0 rounded-full border-2 border-primary/40"
                  />
                )}
                <Link
                  to="/hamlets"
                  aria-label={`${h.name}: ${h.families} أسرة`}
                  className={`hb-bubble group relative grid size-full place-items-center overflow-hidden rounded-full border-[3px] bg-[radial-gradient(circle_at_30%_25%,rgb(255_255_255/0.97),rgb(232_245_237/0.9)_70%)] shadow-[0_12px_30px_rgb(22_120_78/0.28),inset_0_0_0_1px_rgb(255_255_255/0.8)] backdrop-blur-sm ${
                    big ? "border-[rgb(190_150_60)]" : "border-primary"
                  }`}
                >
                  {/* تعبئة خضرا بتكبر من النص لما الماوس يقف */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 scale-0 rounded-full bg-primary transition-transform duration-500 ease-out group-hover:scale-100"
                  />
                  <div className="relative z-10 transition-colors duration-300">
                    <p className="px-3 text-sm font-bold leading-5 text-foreground group-hover:text-white">{h.name}</p>
                    <p
                      className={`nums mt-1 font-extrabold leading-none text-primary group-hover:text-white ${
                        big ? "text-4xl" : "text-2xl"
                      }`}
                    >
                      {fmt(h.families)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground group-hover:text-white/85">أسرة</p>
                  </div>
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/* ---------- سلايدر الأخبار ----------
   كل خبر بعرض الصفحة (صورة وكلام)، وبيتحرك لوحده وبيقف لما الماوس يقف عليه.
   - سرعة التحرك التلقائي: غيّري NEWS_AUTO_MS (بالميلي ثانية، كل ما كبر الرقم بقى أبطأ) */
const NEWS_AUTO_MS = 2500;

function NewsSlider() {
  const n = news.length;
  // بنضيف نسخة من أول خبر في الآخر، عشان اللفة تكمل من غير قطع
  const slides = [...news, news[0]];
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const goTo = (i: number) => {
    setAnimate(true);
    setIndex(i);
  };
  const next = () => goTo(index + 1);
  const prev = () => {
    if (index > 0) return goTo(index - 1);
    // من الأول نقفز للآخر من غير حركة، وبعدين نرجع خطوة بحركة
    setAnimate(false);
    setIndex(n);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setAnimate(true);
        setIndex(n - 1);
      }),
    );
  };

  // لما نوصل لنسخة الأول، نرجع للأول من غير ما حد يحس
  useEffect(() => {
    if (index < n) return;
    const t = setTimeout(() => {
      setAnimate(false);
      setIndex(index - n);
    }, 660);
    return () => clearTimeout(t);
  }, [index, n]);

  // التحرك التلقائي
  useEffect(() => {
    if (paused || index >= n || n < 2) return;
    const timer = setTimeout(() => {
      setAnimate(true);
      setIndex(index + 1);
    }, NEWS_AUTO_MS);
    return () => clearTimeout(timer);
  }, [index, n, paused]);

  const active = index % n;
  const arrow =
    "absolute top-[22%] z-30 grid size-11 place-items-center rounded-full border border-border bg-background text-primary shadow-soft transition-colors hover:bg-primary hover:text-primary-foreground";

  return (
    <div
      data-reveal-whole
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <style>{`
        @keyframes news-kb { from { transform: scale(1); } to { transform: scale(1.08); } }
        @media (prefers-reduced-motion: no-preference) {
          .news-kb { animation: news-kb 3.5s ease-out both; }
        }
      `}</style>
      <div
        className="overflow-hidden rounded-3xl"
        onTouchStart={(e) => {
          setPaused(true);
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          touchX.current = null;
          setPaused(false);
          if (start === null) return;
          const dx = e.changedTouches[0].clientX - start;
          if (dx < -40) next();
          else if (dx > 40) prev();
        }}
      >
        <div
          className={`flex ${animate ? "transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)]" : ""}`}
          style={{ transform: `translateX(${index * 100}%)` }}
        >
          {slides.map((item, i) => (
            <article
              key={`${item.id}-${i}`}
              aria-hidden={i >= n}
              className="w-full shrink-0 overflow-hidden border border-border bg-card"
            >
              <Link to="/news" className="group/img relative block overflow-hidden">
                <div className="transition-transform duration-700 ease-out group-hover/img:scale-105">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    loading="lazy"
                    width={1200}
                    height={800}
                    className={`h-56 w-full object-cover sm:h-64 lg:h-72 ${i === index ? "news-kb" : ""}`}
                  />
                </div>
                {/* طبقة خضرا فاتحة شفافة بتظهر لما الماوس يقف على الصورة */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-linear-to-t from-[rgb(22_120_78/0.55)] to-[rgb(134_214_164/0.25)] opacity-0 transition-opacity duration-500 group-hover/img:opacity-100"
                >
                  <span className="translate-y-4 rounded-full bg-white/90 px-5 py-1.5 text-sm font-extrabold text-primary opacity-0 transition-all duration-500 group-hover/img:translate-y-0 group-hover/img:opacity-100">
                    اقرأ الخبر
                  </span>
                </span>
              </Link>
              <div className="px-7 py-5 sm:px-10">
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="rounded-full bg-accent px-3 py-1 font-bold text-accent-foreground">{item.category}</span>
                  {item.date && (
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-3.5" /> <span className="nums">{item.date}</span>
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-xl font-extrabold leading-snug sm:text-2xl sm:leading-snug">{item.title}</h3>
                <p className="mt-2 line-clamp-2 max-w-3xl text-base leading-8 text-muted-foreground">{item.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {n > 1 && (
        <>
          <button type="button" onClick={prev} aria-label="الخبر السابق" className={`${arrow} -start-2 sm:-start-5`}>
            <ChevronRight className="size-5" />
          </button>
          <button type="button" onClick={next} aria-label="الخبر التالي" className={`${arrow} -end-2 sm:-end-5`}>
            <ChevronLeft className="size-5" />
          </button>
          <div className="mt-5 flex justify-center gap-2">
            {Array.from({ length: n }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`الخبر ${i + 1}`}
                aria-current={i === active}
                className={`h-2.5 rounded-full transition-all duration-300 ${i === active ? "w-7 bg-primary" : "w-2.5 bg-primary/25 hover:bg-primary/50"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Index() {
  useScrollReveal();
  const ramadanCampaign = campaigns.find((c) => c.id === "ramadan-bags");
  return (
    <SiteLayout>
      {/* Hero */}
      <Hero />

      <StatsBar />

      {/* Campaigns */}
      <section className="wrap py-20">
        <SectionHeading
          eyebrow="حملات التبرع"
          title="حملات تحتاج دعمك الآن"
          desc="اختر الحملة الأقرب لقلبك، وتابع أثر تبرعك بالأرقام."
        />
        <CampaignSlider />
      </section>

      {/* Services */}
      <section className="bg-secondary/60 pb-8 pt-4">
        <div className="wrap">
          {/* -mb بتقلل المسافة بين العنوان والكروت عشان القسم يبان كله في شاشة واحدة */}
          <div className="-mb-4">
            <SectionHeading
              eyebrow="خدماتنا"
              title="برامج وخدمات تغطي احتياجات الأسرة"
            />
          </div>
          {/* كل كارت بيفتح صفحة الخدمات، فمش محتاجين رابط "كل الخدمات" منفصل */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => (
              <Link
                key={s.id}
                to="/services"
                className="group relative overflow-hidden rounded-3xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-[0_18px_40px_rgb(22_120_78/0.18)]"
              >
                {/* خط أخضر بيتمدد من النص فوق لما الماوس يقف */}
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-1 origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100"
                />
                {/* أيقونة كبيرة باهتة جدًا في الخلفية كزخرفة */}
                <s.icon
                  aria-hidden
                  className="pointer-events-none absolute -bottom-7 -start-7 size-28 -rotate-12 text-primary/[0.06] transition-all duration-500 group-hover:scale-110 group-hover:text-primary/[0.12]"
                />
                {/* سهم صغير بيظهر لما الماوس يقف، يوضح إن الكارت بيفتح الصفحة */}
                <span
                  aria-hidden
                  className="absolute end-4 top-4 grid size-8 translate-x-2 place-items-center rounded-full bg-accent text-primary opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                >
                  <ArrowLeft className="size-4" />
                </span>
                <div className="relative flex items-center gap-3">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-primary to-[rgb(14_77_49)] text-primary-foreground shadow-[0_10px_20px_rgb(22_120_78/0.3),inset_0_1px_0_rgb(255_255_255/0.25)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                    <s.icon className="size-7" />
                  </span>
                  <h3 className="pe-6 text-base font-extrabold leading-6 text-foreground">{s.title}</h3>
                </div>
                <p className="relative mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">{s.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Quran */}
      <section className="wrap grid items-center gap-12 py-20 lg:grid-cols-2">
        <div>
          <SectionHeading
            eyebrow="تحفيظ القرآن الكريم"
            title="حلقات منتظمة تزرع القرآن في قلوب أبنائنا"
            desc="حلقات منتظمة للبنين والبنات مع متابعة الحضور ومستوى الحفظ وتقارير لأولياء الأمور."
          />
          <dl className="-mt-4 grid grid-cols-3 gap-4">
            {[
              { v: "2", l: "محفّظين" },
              { v: "بنين وبنات", l: "حلقات للجنسين" },
              { v: "تقارير", l: "لأولياء الأمور" },
            ].map((x) => (
              <div key={x.l} className="rounded-2xl bg-accent p-5 text-center">
                <dd className="nums text-2xl font-extrabold leading-snug text-primary">{x.v}</dd>
                <dt className="mt-1 text-sm text-accent-foreground">{x.l}</dt>
              </div>
            ))}
          </dl>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild className="h-12 rounded-full px-7 font-bold">
              <Link to="/quran">
                <BookOpen className="size-4" /> سجّل ابنك في الحلقات
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-12 rounded-full border-primary/30 px-7 font-bold text-primary">
              <Link to="/donate" search={{ campaign: "quran" }}>
                ادعم التحفيظ
              </Link>
            </Button>
          </div>
        </div>
        <img
          src={images.quran}
          alt="أطفال يحملون شهادات تكريم في نشاط تحفيظ القرآن الكريم"
          loading="lazy"
          width={1200}
          height={800}
          className="aspect-[4/3] w-full rounded-[2rem] rounded-ss-[5rem] object-cover shadow-soft"
        />
      </section>

      {/* Hamlets */}
      <section className="relative overflow-hidden bg-secondary/60 pb-14 pt-8">
        <img
          data-reveal-skip
          src={HAMLETS_BG}
          alt=""
          aria-hidden
          loading="lazy"
          className="absolute inset-0 size-full object-cover object-bottom"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
        {/* طبقة فاتحة فوق الصورة عشان الكلام والدواير يتقروا بوضوح.
            لو عايزة الصورة تبان أكتر قلّلي الأرقام (0.86 و0.5 و0.6)، ولو عايزاها أخف زوّديها */}
        <div
          data-reveal-skip
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(250_247_240/0.86),rgb(250_247_240/0.5)_45%,rgb(250_247_240/0.6))]"
        />
        <div className="wrap relative">
          {/* إجمالي الأسر: فوق على الشمال */}
          <div className="mb-4 text-center sm:absolute sm:end-0 sm:top-0 sm:mb-0">
            <p className="nums text-5xl font-extrabold leading-none text-primary">{fmt(totals.families)}</p>
            <p className="mt-1 text-sm font-semibold text-foreground/80">أسرة مستحقة</p>
          </div>
          <div className="relative -mb-4 sm:-start-6">
            <SectionHeading eyebrow="نجوع الشورانية" title="أسرنا المستحقة في كل نجع" />
          </div>
          <HamletBubbles />
        </div>
      </section>

      {/* About */}
      <section className="wrap grid items-center gap-12 py-20 lg:grid-cols-[1.3fr_1fr]">
        {/* لوحة خضرا بلون الجمعية، والشعار كبير جواها في كارت أبيض.
            لو عايزاها تقرب من اليمين أكتر زوّدي الرقم في lg:-ms-20، ولو أقل صغّريه */}
        <div className="group relative overflow-hidden lg:-ms-20 rounded-[2rem] rounded-ee-[5rem] bg-primary px-5 pb-8 pt-5 shadow-soft sm:px-10 sm:pb-10 sm:pt-10">
          <span aria-hidden className="pointer-events-none absolute -start-20 -top-20 size-64 rounded-full bg-white/10" />
          <span aria-hidden className="pointer-events-none absolute -bottom-24 -end-16 size-72 rounded-full bg-white/10" />
          <span aria-hidden className="pointer-events-none absolute -bottom-10 start-10 size-28 rounded-full border-2 border-white/20" />
          <div className="relative rounded-3xl bg-white p-3 shadow-[0_24px_50px_rgb(0_0_0/0.28)] transition-transform duration-500 group-hover:-translate-y-1.5 sm:p-4">
            <img
              src={emblem}
              alt="شعار جمعية أبناء الشورانية للتنمية"
              loading="lazy"
              className="w-full rounded-2xl object-contain"
            />
          </div>
          <p className="relative mt-6 text-center text-lg font-extrabold text-white sm:text-xl">معًا من أجل مجتمع أفضل</p>
        </div>
        <div>
          <SectionHeading
            eyebrow="من نحن"
            title="جمعية أهلية من أبناء البلد، لأهل البلد"
            desc="تأسست الجمعية بسواعد أبناء الشورانية لتنظيم العمل الخيري والتنموي في القرية ونجوعها، ومنذ ذلك الحين تتسع خدماتها عامًا بعد عام بمشاركة الأعضاء والمتبرعين والمتطوعين."
          />
          <div className="-mt-4 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Target, t: "رسالتنا", d: "وصول المساعدة لمستحقيها بكرامة وعدل وشفافية." },
              { icon: Eye, t: "رؤيتنا", d: "قرية متكافلة لا تُترك فيها أسرة دون سند." },
              { icon: Sprout, t: "أهدافنا", d: "تنمية الإنسان: صحةً وتعليمًا ومعيشةً." },
            ].map((x) => (
              <Link
                key={x.t}
                to="/about"
                className="group rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary hover:shadow-soft"
              >
                <IconTile icon={x.icon} className="size-11 transition-colors group-hover:bg-primary group-hover:text-primary-foreground" />
                <h3 className="mt-4 text-base font-bold">{x.t}</h3>
                <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{x.d}</p>
              </Link>
            ))}
          </div>
          <div className="mt-7">
            <Button asChild className="group h-12 rounded-full px-7 font-bold">
              <Link to="/about">
                اعرف أكتر عن الجمعية
                <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1.5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* News */}
      <section className="wrap pb-20">
        <SectionHeading eyebrow="الأخبار والأنشطة" title="آخر أخبار الجمعية" />
        <NewsSlider />
      </section>

      {/* Join + volunteer */}
      <section className="wrap grid gap-6 pb-24 lg:grid-cols-2">
        <div className="rounded-[2rem] bg-accent p-8 sm:p-10">
          <IconTile icon={UserPlus} className="bg-primary text-primary-foreground" />
          <h2 className="mt-5 text-2xl font-extrabold text-accent-foreground sm:text-3xl">انضم لعضوية الجمعية</h2>
          <p className="mt-3 leading-8 text-accent-foreground/80">
            اشتراك شهري أو سنوي، بطاقة عضوية رقمية برمز QR، وحساب تتابع منه مدفوعاتك وتجدد اشتراكك.
          </p>
          <Button asChild className="mt-6 h-12 rounded-full px-7 font-bold">
            <Link to="/membership">سجّل عضويتك</Link>
          </Button>
        </div>
        <div className="rounded-[2rem] bg-sand p-8 sm:p-10">
          <IconTile icon={HandHeart} className="bg-background text-primary" />
          <h2 className="mt-5 text-2xl font-extrabold text-secondary-foreground sm:text-3xl">تطوّع بوقتك ومهارتك</h2>
          <p className="mt-3 leading-8 text-secondary-foreground/80">
            شارك في التجهيز والتوزيع والقوافل الطبية والتدريس، ونسجّل لك ساعات تطوعك وأنشطتك.
          </p>
          <Button asChild variant="outline" className="mt-6 h-12 rounded-full border-primary/40 bg-background px-7 font-bold text-primary">
            <Link to="/volunteer">سجّل كمتطوع</Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}