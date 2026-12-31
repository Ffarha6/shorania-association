import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { can, sections, useMe } from "@/components/admin/shell";
import { api } from "@/lib/api";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const me = useMe();
  const [stats, setStats] = useState<[string, number][]>([]);

  useEffect(() => {
    async function load() {
      const list: [string, number][] = [];
      if (can(me, "members")) {
        const u = await api<{ total_customers: number; new_this_month: number; staff_count: number }>("/api/admin/users/stats/").catch(() => null);
        if (u) list.push(["إجمالي الحسابات", u.total_customers], ["حسابات جديدة هذا الشهر", u.new_this_month], ["المشرفين", u.staff_count]);
      }
      const v = await api<unknown[]>("/api/beneficiaries/villages/").catch(() => null);
      if (v) list.push(["النجوع", v.length]);
      setStats(list);
    }
    load();
  }, [me]);

  return (
    <>
      <h1 className="text-3xl font-extrabold text-emerald-950">مرحبًا {me.first_name || me.username}</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="text-sm font-bold">{label}</p>
            <p className="mt-2 text-3xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>
      <h2 className="mb-3 mt-8 text-xl font-extrabold">الأقسام</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {sections.filter((s) => can(me, s.perm)).map((s) => (
          <Link key={s.id} to="/admin/$section" params={{ section: s.id }} className="grid justify-items-center gap-2 rounded-2xl border bg-white p-5 text-center text-sm font-bold hover:border-emerald-700">
            <s.icon className="size-7 text-emerald-800" />
            {s.label}
          </Link>
        ))}
      </div>
    </>
  );
}
