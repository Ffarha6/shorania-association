import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { CheckCircle2, Heart, Target, Users, Wallet } from "lucide-react";

import { IconTile, ProgressBar } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { campaignById, egp, fmt, pct } from "@/lib/data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/campaigns/$id")({
  loader: ({ params }) => {
    const campaign = campaignById(params.id);
    if (!campaign) throw notFound();
    return campaign;
  },
  head: ({ loaderData }) =>
    loaderData
      ? seo(loaderData.title, loaderData.summary)
      : { meta: [{ title: "حملة غير موجودة" }, { name: "robots", content: "noindex" }] },
  component: CampaignPage,
  notFoundComponent: () => (
    <SiteLayout>
      <div className="wrap py-24 text-center">
        <h1 className="text-3xl font-extrabold">الحملة غير موجودة</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/campaigns">كل الحملات</Link>
        </Button>
      </div>
    </SiteLayout>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <SiteLayout>
      <div className="wrap py-24 text-center">
        <h1 className="text-2xl font-bold">تعذّر تحميل الحملة</h1>
        <p className="mt-2 text-muted-foreground">{error instanceof Error ? error.message : "حدث خطأ غير متوقع"}</p>
      </div>
    </SiteLayout>
  ),
});

function CampaignPage() {
  const c = Route.useLoaderData();
  const p = c.goal && c.raised !== null ? pct(c.raised, c.goal) : null;
  const facts = [
    c.raised !== null && { icon: Wallet, l: "إجمالي التبرعات المؤكدة", v: egp(c.raised) },
    c.goal !== null && { icon: Target, l: "الهدف المالي", v: egp(c.goal) },
    c.goal !== null && c.raised !== null && { icon: Heart, l: "المبلغ المتبقي", v: egp(Math.max(0, c.goal - c.raised)) },
    c.donors !== null && { icon: Users, l: "عدد المتبرعين", v: fmt(c.donors) },
  ].filter((f) => f !== false);
  return (
    <SiteLayout>
      <section className="wrap grid gap-10 py-12 lg:grid-cols-[1.2fr_1fr] lg:py-16">
        <div>
          <img src={c.image} alt={c.title} fetchPriority="high" width={1200} height={800} className="aspect-[3/2] w-full rounded-[2rem] object-cover shadow-soft" />
          <h2 className="mt-10 text-2xl font-extrabold">عن الحملة</h2>
          <p className="mt-3 leading-9 text-muted-foreground">{c.summary}</p>
          <p className="mt-3 leading-9 text-muted-foreground">{c.description}</p>
          <ul className="mt-6 grid gap-3">
            {["يُسجَّل كل تبرع برقم عملية ويصلك تأكيد به.", "تُعتمد التبرعات بعد التحقق من نجاح عملية الدفع.", "تقرير ختامي يُنشر بعد انتهاء الحملة."].map((t) => (
              <li key={t} className="flex items-start gap-3 text-sm leading-7">
                <CheckCircle2 className="mt-1 size-4 shrink-0 text-success" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <aside className="h-fit rounded-[2rem] border border-border bg-card p-7 shadow-soft lg:sticky lg:top-28">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-accent px-3 py-1 text-accent-foreground">{c.category}</span>
            <span className="rounded-full bg-success/12 px-3 py-1 text-success">{c.status}</span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold leading-snug text-foreground">{c.title}</h1>
          {p !== null && (
            <div className="mt-6">
              <div className="mb-2 flex justify-between text-sm">
                <span className="nums font-extrabold text-primary">{p}%</span>
                <span className="text-muted-foreground">نسبة الإنجاز</span>
              </div>
              <ProgressBar value={p} className="h-3" />
            </div>
          )}
          <dl className="mt-6 grid grid-cols-2 gap-3">
            {facts.map((f) => (
              <div key={f.l} className="rounded-2xl bg-muted p-4">
                <IconTile icon={f.icon} className="size-9 rounded-xl" />
                <dt className="mt-3 text-xs text-muted-foreground">{f.l}</dt>
                <dd className="nums mt-1 text-lg font-extrabold">{f.v}</dd>
              </div>
            ))}
          </dl>
          <Button asChild className="mt-6 h-13 w-full rounded-2xl py-3.5 text-lg font-extrabold">
            <Link to="/donate" search={{ campaign: c.id }}>
              <Heart className="size-5 fill-current" /> تبرع لهذه الحملة
            </Link>
          </Button>
        </aside>
      </section>
    </SiteLayout>
  );
}
