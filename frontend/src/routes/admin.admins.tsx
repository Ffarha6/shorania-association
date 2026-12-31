import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useMe } from "@/components/admin/shell";
import { api } from "@/lib/api";

export const Route = createFileRoute("/admin/admins")({ component: Admins });

type User = { id: number; full_name: string; username: string; email: string; is_superuser: boolean };
type Admin = User & { role_display: string; admin_permissions?: string[] };
type Module = { key: string; label: string };
const btn = "rounded-full bg-emerald-900 px-4 py-2 text-sm font-bold text-white";

function Admins() {
  const me = useMe();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [roles, setRoles] = useState<Record<string, string>>({});
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [found, setFound] = useState<User[]>([]);
  const [edit, setEdit] = useState<{ id: number; name: string; perms: string[] } | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    const list = await api<{ results: Admin[] }>("/api/admin/admins/?page_size=100");
    setAdmins(list.results);
    setModules(await api<Module[]>("/api/admin/admins/permission-modules/"));
    const stats = await api<{ roles: Record<string, string> }>("/api/admin/admins/stats/");
    setRoles(stats.roles);
    setRole(Object.keys(stats.roles)[0] ?? "");
  }
  const run = (job: () => Promise<unknown>) => job().catch((e: Error) => setMessage(e.message));

  useEffect(() => {
    if (me.is_superuser) run(load);
  }, [me]);

  if (!me.is_superuser) return <p>الصفحة دي للسوبر أدمن بس.</p>;

  async function open(a: Admin) {
    const d = await api<Admin>(`/api/admin/admins/${a.id}/`);
    setEdit({ id: a.id, name: a.full_name || a.username, perms: d.admin_permissions ?? [] });
  }

  return (
    <>
      <h1 className="text-3xl font-extrabold text-emerald-950">المشرفين والصلاحيات</h1>
      {message && <p role="status" className="mt-3 font-bold">{message}</p>}

      <form className="mt-6 flex flex-wrap gap-2" onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          const r = await api<{ results: User[] }>(`/api/admin/users/?role=customer&search=${encodeURIComponent(search)}`);
          setFound(r.results);
          setMessage(r.results.length ? "" : "مفيش حساب بالاسم ده. لازم يعمل حساب من الموقع الأول.");
        });
      }}>
        <input required value={search} onChange={(e) => setSearch(e.target.value)} placeholder="إضافة مشرف: اكتب الإيميل أو الموبايل" className="h-10 min-w-64 flex-1 rounded-xl border bg-white px-4" />
        <select aria-label="الدور" value={role} onChange={(e) => setRole(e.target.value)} className="rounded-xl border bg-white px-3">
          {Object.entries(roles).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
        <button className={btn}>بحث</button>
      </form>
      {found.map((u) => (
        <div key={u.id} className="mt-2 flex justify-between gap-3 rounded-xl border bg-white p-3">
          <span>{u.full_name || u.username} ({u.email})</span>
          <button className={btn} onClick={() => run(async () => {
            await api(`/api/admin/admins/${u.id}/promote/`, { method: "POST", body: JSON.stringify({ admin_role: role }) });
            setFound([]);
            await load();
            setMessage("اتضاف كمشرف. حددي صلاحياته من الجدول.");
          })}>خليه مشرف</button>
        </div>
      ))}

      <div className="mt-6 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-right text-sm">
          <thead className="bg-slate-100"><tr><th className="p-3">الاسم</th><th className="p-3">الإيميل</th><th className="p-3">الدور</th><th className="p-3">الإجراءات</th></tr></thead>
          <tbody>
            {admins.map((a) => (
              <tr key={a.id} className="border-t">
                <td className="p-3 font-bold">{a.full_name || a.username}</td>
                <td className="p-3">{a.email}</td>
                <td className="p-3">{a.role_display}</td>
                <td className="p-3">
                  {!a.is_superuser && (
                    <div className="flex gap-3 font-bold">
                      <button className="text-emerald-800" onClick={() => run(() => open(a))}>الصلاحيات</button>
                      <button className="text-red-700" onClick={() => edit?.id !== a.id && setEdit({ id: -a.id, name: a.full_name || a.username, perms: [] })}>إلغاء الإشراف</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {edit && (
        <div className="mt-5 rounded-2xl border border-emerald-300 bg-white p-5">
          {edit.id > 0 ? (
            <>
              <h2 className="font-extrabold">صلاحيات {edit.name}</h2>
              <div className="my-4 grid gap-2 sm:grid-cols-3">
                {modules.map((m) => (
                  <label key={m.key} className="flex items-center gap-2">
                    <input type="checkbox" checked={edit.perms.includes(m.key)} onChange={(e) => setEdit({ ...edit, perms: e.target.checked ? [...edit.perms, m.key] : edit.perms.filter((p) => p !== m.key) })} />
                    {m.label}
                  </label>
                ))}
              </div>
              <button className={btn} onClick={() => run(async () => {
                await api(`/api/admin/admins/${edit.id}/permissions/`, { method: "PATCH", body: JSON.stringify({ admin_permissions: edit.perms }) });
                setEdit(null);
                setMessage("الصلاحيات اتحفظت.");
              })}>حفظ الصلاحيات</button>
            </>
          ) : (
            <>
              <p className="mb-3 font-bold">تلغي إشراف {edit.name}؟</p>
              <button className={btn} onClick={() => run(async () => {
                await api(`/api/admin/admins/${-edit.id}/demote/`, { method: "DELETE" });
                setEdit(null);
                await load();
                setMessage("اتلغى الإشراف.");
              })}>أيوه، إلغاء الإشراف</button>
            </>
          )}
          <button className="mx-3 text-sm font-bold" onClick={() => setEdit(null)}>رجوع</button>
        </div>
      )}
    </>
  );
}
