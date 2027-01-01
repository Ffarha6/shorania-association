import { Link } from "@tanstack/react-router";
import { BarChart3, BookOpen, Bus, ClipboardList, Coins, ExternalLink, Globe, Home, IdCard, Landmark, LogOut, MapPin, Menu, Package, Settings, ShieldCheck, Target, Users } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { Logo } from "@/components/site/parts";
import { api } from "@/lib/api";

export type Me = { first_name: string; username: string; is_staff: boolean; is_superuser: boolean; admin_permissions?: string[] };

export const sections = [
  { id: "donations", label: "التبرعات", perm: "donations", icon: Coins },
  { id: "campaigns", label: "الحملات الخيرية", perm: "programs", icon: Target },
  { id: "families", label: "الأسر المستحقة", perm: "beneficiaries", icon: Users },
  { id: "requests", label: "طلبات المساعدة", perm: "aid_requests", icon: ClipboardList },
  { id: "aid", label: "المساعدات والتوزيع", perm: "programs", icon: Package },
  { id: "villages", label: "النجوع والمناطق", perm: "beneficiaries", icon: MapPin },
  { id: "members", label: "الأعضاء والاشتراكات", perm: "members", icon: IdCard },
  { id: "quran", label: "تحفيظ القرآن", perm: "quran", icon: BookOpen },
  { id: "transport", label: "نقل الموتى", perm: "transport", icon: Bus },
  { id: "finance", label: "المالية والمصروفات", perm: "reports", icon: Landmark },
  { id: "volunteer", label: "المتطوعين", perm: "volunteers", icon: Users },
  { id: "content", label: "المحتوى والخدمات", perm: "content", icon: Globe },
  { id: "reports", label: "التقارير", perm: "reports", icon: BarChart3 },
  { id: "settings", label: "الإعدادات", perm: "settings", icon: Settings },
];

export const can = (me: Me, perm: string) => me.is_superuser || (me.admin_permissions ?? []).includes(perm);

const MeContext = createContext<Me | null>(null);
export const useMe = () => useContext(MeContext)!;

const item = "flex items-center gap-3 rounded-xl px-4 py-2 text-sm font-bold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-amber-400";
const active = { className: "bg-emerald-700" };

export function AdminShell({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("token")) return window.location.assign("/login");
    api<Me>("/api/auth/user/")
      .then((u) => (u.is_staff ? setMe(u) : window.location.assign("/")))
      .catch(() => {
        localStorage.removeItem("token");
        window.location.assign("/login");
      });
  }, []);

  if (!me) return <p dir="rtl" className="p-10 text-center">جاري التحميل...</p>;

  async function logout() {
    await api("/api/auth/logout/", { method: "POST" }).catch(() => null);
    localStorage.removeItem("token");
    window.location.assign("/login");
  }

  return (
    <MeContext.Provider value={me}>
      <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
        <aside className={`${open ? "block" : "hidden"} w-full shrink-0 border-l-4 border-amber-500 bg-emerald-950 p-4 text-white lg:block lg:w-64`}>
          <div className="mb-4 flex items-center gap-3 border-b border-white/15 pb-4">
            <span className="size-12 rounded-full bg-white p-1"><Logo className="size-full" /></span>
            <p className="text-sm font-extrabold leading-6">جمعية أبناء الشورانية<br />للتنمية</p>
          </div>
          <nav className="grid gap-1" onClick={() => setOpen(false)}>
            <Link to="/admin" activeOptions={{ exact: true }} activeProps={active} className={item}><Home className="size-5" />لوحة التحكم</Link>
            {sections.filter((s) => can(me, s.perm)).map((s) => (
              <Link key={s.id} to="/admin/$section" params={{ section: s.id }} activeProps={active} className={item}><s.icon className="size-5" />{s.label}</Link>
            ))}
            {me.is_superuser && <Link to="/admin/admins" activeProps={active} className={item}><ShieldCheck className="size-5" />المشرفين والصلاحيات</Link>}
            <a href="/" className={`${item} mt-4 justify-center border border-amber-500`}><ExternalLink className="size-4" />معاينة الموقع</a>
          </nav>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="flex items-center justify-between gap-3 border-b bg-white px-5 py-3">
            <button className="lg:hidden" aria-label="القائمة" onClick={() => setOpen(!open)}><Menu /></button>
            <p className="text-sm"><b>{me.first_name || me.username}</b> <span className="text-slate-500">{me.is_superuser ? "سوبر أدمن" : "مشرف"}</span></p>
            <button onClick={logout} className="flex items-center gap-2 text-sm font-bold text-red-700"><LogOut className="size-4" />خروج</button>
          </header>
          <main className="p-5 lg:p-8">{children}</main>
        </div>
      </div>
    </MeContext.Provider>
  );
}
