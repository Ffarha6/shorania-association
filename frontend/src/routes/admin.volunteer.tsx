import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { api } from "@/lib/api";

export const Route = createFileRoute("/admin/volunteer")({ component: Volunteers });

type Row = {
  id: number; name: string; phone: string | null; village_name: string; age: number;
  area: string; skills: string; availability: string; status: "pending" | "accepted" | "rejected";
};

const labels = { pending: "قيد المراجعة", accepted: "مقبول", rejected: "مرفوض" };

function Volunteers() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  const load = () => api<Row[]>("/api/volunteers/applications/").then(setRows).catch((e: Error) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function decide(id: number, status: "accepted" | "rejected") {
    if (!window.confirm(status === "accepted" ? "قبول الطلب؟" : "رفض الطلب؟")) return;
    await api(`/api/volunteers/applications/${id}/decide/`, { method: "POST", body: JSON.stringify({ status }) })
      .then(load)
      .catch((e: Error) => setError(e.message));
  }

  return (
    <div className="space-y-4 p-6">
      <h1 className="text-2xl font-extrabold">طلبات التطوع</h1>
      {error && <p className="font-bold text-red-700">{error}</p>}
      {rows?.length === 0 && <p>مفيش طلبات لسه.</p>}
      {rows?.map((r) => (
        <article key={r.id} className="rounded-2xl border bg-white p-5">
          <p className="font-bold">{r.name} · {r.area} · {labels[r.status]}</p>
          <p className="text-sm">{r.village_name} · {r.age} سنة · {r.phone}</p>
          <p className="mt-2 text-sm">{r.skills} {r.availability && `· ${r.availability}`}</p>
          <div className="mt-3 flex gap-2">
            {r.status !== "accepted" && <button className="rounded-lg bg-emerald-800 px-4 py-2 text-white" onClick={() => decide(r.id, "accepted")}>قبول</button>}
            {r.status !== "rejected" && <button className="rounded-lg border px-4 py-2" onClick={() => decide(r.id, "rejected")}>رفض</button>}
          </div>
        </article>
      ))}
    </div>
  );
}
