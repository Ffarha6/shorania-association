import { createFileRoute } from "@tanstack/react-router";
import { can, sections, useMe } from "@/components/admin/shell";

export const Route = createFileRoute("/admin/$section")({ component: Section });

function Section() {
  const me = useMe();
  const { section } = Route.useParams();
  const s = sections.find((x) => x.id === section);
  if (!s || !can(me, s.perm)) return <p>القسم ده مش متاح لحسابك.</p>;
  return (
    <>
      <h1 className="text-3xl font-extrabold text-emerald-950">{s.label}</h1>
      <p className="mt-3 text-slate-600">الصفحة دي لسه بنربطها بالبيانات.</p>
    </>
  );
}
