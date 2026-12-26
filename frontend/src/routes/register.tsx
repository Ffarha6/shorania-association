import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/register")({
  head: () => seo("إنشاء حساب جديد", "أنشئ حسابك في جمعية أبناء الشورانية للتنمية."),
  component: Register,
});

const field = "h-12 w-full rounded-xl border border-border bg-background px-4 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30";

const inputs = [
  { name: "first_name", label: "الاسم الأول", type: "text" },
  { name: "last_name", label: "اسم العائلة", type: "text" },
  { name: "email", label: "البريد الإلكتروني", type: "email" },
  { name: "phone", label: "رقم الهاتف", type: "tel" },
  { name: "password", label: "كلمة المرور (8 حروف وأرقام على الأقل)", type: "password" },
];

function Register() {
  const [id, setId] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setMessage("لحظة واحدة...");
    try {
      if (id === null) {
        const res = await api<{ registration_id: number; message: string }>("/api/auth/register/", {
          method: "POST",
          body: JSON.stringify({ ...data, username: data.email }),
        });
        setId(res.registration_id);
        setMessage(res.message);
      } else {
        const res = await api<{ token: string; message: string }>("/api/auth/verify-email/", {
          method: "POST",
          body: JSON.stringify({ registration_id: id, code: data.code }),
        });
        localStorage.setItem("token", res.token);
        setDone(true);
        setMessage(res.message);
      }
    } catch (err) {
      setMessage((err as Error).message.replace(/^\[['"]|['"]\]$/g, ""));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteLayout>
      <section className="wrap flex justify-center py-16">
        <form onSubmit={submit} className="grid w-full max-w-md gap-5 rounded-3xl border border-border bg-card p-8 shadow-soft">
          <h1 className="text-center text-3xl font-extrabold text-primary">إنشاء حساب جديد</h1>

          {id === null &&
            inputs.map((i) => (
              <label key={i.name} className="grid gap-2 text-sm font-bold">
                {i.label}
                <input required name={i.name} type={i.type} className={field} />
              </label>
            ))}

          {id !== null && !done && (
            <label className="grid gap-2 text-sm font-bold">
              كود التفعيل اللي وصلك على الإيميل
              <input required name="code" autoComplete="one-time-code" className={field} />
            </label>
          )}

          {!done && (
            <Button type="submit" disabled={busy} className="h-12 rounded-full text-base font-extrabold">
              {id === null ? "إنشاء الحساب" : "تفعيل الحساب"}
            </Button>
          )}

          {message && <p role="status" className="text-center text-sm font-semibold text-muted-foreground">{message}</p>}

          <p className="text-center text-sm">
            عندك حساب؟ <Link to="/login" className="font-bold text-primary underline">سجّل دخولك</Link>
          </p>
        </form>
      </section>
    </SiteLayout>
  );
}