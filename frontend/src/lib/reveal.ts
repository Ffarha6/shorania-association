import { useEffect } from "react";

/* ---------- أنيميشن الظهور أثناء السكرول (للصفحات الداخلية) ----------
   كل عنصر في كل قسم (بعد الهيدر الكبير اللي فوق) يطلع بحركة لما يدخل الشاشة،
   ويستخبى لما يخرج منها، فيطلع تاني كل مرة ترجعي له (حتى لو سكرولتي بسرعة).
   - أبطأ/أسرع: غيّري REVEAL_DURATION
   - التتابع بين العناصر: غيّري REVEAL_STAGGER
   - مسافة الطلوع (كل ما كبرت الحركة بانت أكتر): غيّري REVEAL_DISTANCE
   - عنصر عايزاه ما يتحركش: حطي عليه data-reveal-skip
   - عنصر عايزاه يتحرك كله كوحدة: حطي عليه data-reveal-whole */
const REVEAL_DURATION = 600;
const REVEAL_STAGGER = 80;
const REVEAL_DISTANCE = 48;

// العنصر اللي له خلفية أو إطار أو حواف مدوّرة نحرّكه كله كوحدة،
// وأي حاوية عادية نفتحها ونحرّك اللي جواها واحد واحد
function isVisualBox(el: HTMLElement) {
  return Array.from(el.classList).some((c) => /^(bg-|border|rounded|shadow)/.test(c));
}

function collectRevealTargets(parent: HTMLElement, out: HTMLElement[], depth: number) {
  for (const child of Array.from(parent.children) as HTMLElement[]) {
    const tag = child.tagName;
    if (tag === "STYLE" || tag === "SCRIPT") continue;
    if (child.dataset.revealSkip !== undefined) continue;
    if (child.dataset.revealWhole !== undefined) {
      out.push(child);
      continue;
    }
    const canSplit =
      depth < 4 &&
      (tag === "DIV" || tag === "UL" || tag === "OL" || tag === "DL") &&
      !isVisualBox(child) &&
      child.children.length > 0;
    if (canSplit) collectRevealTargets(child, out, depth + 1);
    else out.push(child);
  }
}

export function useScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // أول قسم هو الهيدر الكبير، سيبه زي ما هو
    const sections = Array.from(document.querySelectorAll("section")).slice(1) as HTMLElement[];
    const items: { el: HTMLElement; delay: number; shown: boolean; timer?: number }[] = [];

    for (const section of sections) {
      const list: HTMLElement[] = [];
      collectRevealTargets(section, list, 0);
      list.forEach((el, i) => items.push({ el, delay: Math.min(i, 6) * REVEAL_STAGGER, shown: false }));
    }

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