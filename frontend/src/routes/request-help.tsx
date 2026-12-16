import { createFileRoute } from "@tanstack/react-router";
import { BellRing, FileSearch, HandHeart, Lock, Send } from "lucide-react";

import { DemoForm, IconTile, PageHero, type Field } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { hamlets } from "@/lib/data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/request-help")({
  head: () => seo("طلب مساعدة", "قدّم طلب مساعدة إلكترونيًا لجمعية أبناء الشورانية وتابع حالته دون الحضور للمقر."),
  component: RequestHelp,
});

const fields: Field[] = [
  { name: "name", label: "الاسم بالكامل" },
  { name: "phone", label: "رقم الهاتف", type: "tel" },
  { name: "address", label: "العنوان" },
  { name: "hamlet", label: "النجع", type: "select", options: hamlets.map((h) => h.name) },
  { name: "size", label: "عدد أفراد الأسرة", type: "number" },
  { name: "type", label: "نوع المساعدة المطلوبة", type: "select", options: ["غذائية", "مالية", "طبية", "اجتماعية", "حالة طارئة"] },
  { name: "desc", label: "وصف الحالة", type: "textarea", full: true },
  { name: "docs", label: "المستندات الداعمة", type: "file", full: true, required: false },
];

const steps = [
  { icon: Send, t: "إرسال الطلب", d: "يصل مباشرة للمسؤول المختص حسب نوع المساعدة." },
  { icon: FileSearch, t: "المراجعة", d: "قد يُطلب منك استكمال بيانات أو مستندات." },
  { icon: BellRing, t: "المتابعة", d: "تتابع حالة طلبك من حسابك حتى اكتماله." },
];

function RequestHelp() {
  return (
    <SiteLayout>
      <PageHero icon={HandHeart} title="طلب مساعدة" desc="املأ النموذج وسنراجع طلبك في أقرب وقت. لا حاجة للحضور إلى الجمعية في البداية." />
      <section className="wrap grid gap-8 py-14 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-soft sm:p-9">
          <DemoForm fields={fields} submitLabel="إرسال الطلب" successMessage="تم استلام طلبك" />
        </div>
        <aside className="grid h-fit gap-4">
          {steps.map((s, i) => (
            <div key={s.t} className="flex gap-4 rounded-3xl border border-border bg-card p-5">
              <IconTile icon={s.icon} />
              <div>
                <p className="nums text-xs font-bold text-olive">الخطوة {i + 1}</p>
                <h2 className="text-base font-bold">{s.t}</h2>
                <p className="mt-1 text-sm leading-7 text-muted-foreground">{s.d}</p>
              </div>
            </div>
          ))}
          <p className="flex gap-3 rounded-3xl bg-secondary p-5 text-sm leading-7 text-secondary-foreground">
            <Lock className="mt-1 size-5 shrink-0 text-success" /> بياناتك سرّية ولا يطّلع عليها إلا المسؤول المختص.
          </p>
        </aside>
      </section>
    </SiteLayout>
  );
}
