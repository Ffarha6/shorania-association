import { createFileRoute, Link } from "@tanstack/react-router";
import { HandHeart } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { PageHero } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { api } from "@/lib/api";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/volunteer")({
  head: () => seo("التطوع", "قدّم للتطوع في جمعية أبناء الشورانية وتابع حالة طلبك وتدريبك."),
  component: Volunteer,
});

type Data = {
  application: { status: "pending" | "accepted" | "rejected"; area: string; note: string } | null;
  lessons: { id: number; title: string; content: string; done: boolean }[];
  areas: string[];
  villages: { id: number; name: string }[];
};

const box = "rounded-2xl border border-border bg-card p-6 shadow-soft";
const input = "w-full rounded-xl border border-border bg-background p-3";
const button = "rounded-xl bg-emerald-800 px-6 py-3 font-bold text-white disabled:opacity-50";

function Volunteer() {
  const [data, setData] = useState<Data | null>(null);
  const [guest, setGuest] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => api<Data>("/api/volunteers/me/").then(setData).catch((e: Error) => setError(e.message));

  useEffect(() => {
    if (localStorage.getItem("token")) load();
    else setGuest(true);
  }, []);

  async function send(path: string, body?: object) {
    setBusy(true);
    setError("");
    try {
      await api(path, { method: "POST", body: JSON.stringify(body ?? {}) });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    send("/api/volunteers/me/", Object.fromEntries(new FormData(e.currentTarget)));
  }

  const app = data?.application;
  const done = data?.lessons.filter((l) => l.done).length ?? 0;

  return (
    <SiteLayout>
      <PageHero icon={HandHeart} title="تطوّع معنا" desc="قدّم طلبك، وبعد القبول هتتفتح لك صفحة التدريب والمتابعة." />
      <section className="wrap max-w-2xl space-y-5 py-12">
        {error && <p role="alert" className="font-bold text-red-700">{error}</p>}
        {guest && (
          <div className={`${box} space-y-4 text-center`}>
            <p>لازم يكون عندك حساب علشان تقدّم وتتابع طلبك.</p>
            <Link to="/login" className={button}>تسجيل الدخول</Link>
          </div>
        )}
        {!guest && !data && !error && <p>جاري التحميل...</p>}
        {data && !app && (
          <form onSubmit={submit} className={`${box} space-y-4`}>
            <select name="village" required className={input} defaultValue="">
              <option value="" disabled>النجع</option>
              {data.villages.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
            <input name="age" type="number" min={18} required placeholder="السن" className={input} />
            <select name="area" required className={input} defaultValue="">
              <option value="" disabled>مجال التطوع</option>
              {data.areas.map((a) => <option key={a}>{a}</option>)}
            </select>
            <textarea name="skills" required placeholder="المهارات والخبرات" className={input} />
            <input name="availability" placeholder="الأوقات المتاحة" className={input} />
            <button disabled={busy} className={button}>إرسال الطلب</button>
          </form>
        )}
        {app && app.status !== "accepted" && (
          <div className={`${box} text-center`}>
            <h2 className="text-2xl font-extrabold">
              {app.status === "pending" ? "طلبك قيد المراجعة" : "لم يتم قبول الطلب"}
            </h2>
            <p className="mt-3">مجال التطوع: {app.area}</p>
            {app.note && <p className="mt-2">{app.note}</p>}
          </div>
        )}
        {app?.status === "accepted" && (
          <>
            <div className={box}>
              <h2 className="text-2xl font-extrabold">أهلًا بيك في فريق {app.area}</h2>
              <p className="my-3">تقدمك في التدريب: {done} من {data!.lessons.length}</p>
              <progress className="w-full" value={done} max={data!.lessons.length || 1} />
            </div>
            {data!.lessons.map((l) => (
              <details key={l.id} className={box}>
                <summary className="cursor-pointer font-bold">{l.done ? "✓ " : ""}{l.title}</summary>
                <p className="my-4 whitespace-pre-line">{l.content}</p>
                {!l.done && (
                  <button disabled={busy} className={button} onClick={() => send(`/api/volunteers/lessons/${l.id}/done/`)}>
                    خلّصت الدرس
                  </button>
                )}
              </details>
            ))}
            {!data!.lessons.length && <p>التدريب هيتضاف قريب.</p>}
          </>
        )}
      </section>
    </SiteLayout>
  );
}
