import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () => seo("تسجيل الدخول", "تسجيل الدخول إلى حسابك في جمعية أبناء الشورانية للتنمية."),
  component: Login,
});

const field = "h-12 w-full rounded-xl border border-border bg-background px-4 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30";

function Login() {
  const [message, setMessage] = useState("");
  return (
    <SiteLayout>
      <section className="wrap flex justify-center py-16">
        <form
          className="grid w-full max-w-md gap-5 rounded-3xl border border-border bg-card p-8 shadow-soft"
          onSubmit={(e) => {
            e.preventDefault();
            setMessage("تسجيل الدخول لسه مش متوصل بالسيرفر.");
          }}
        >
          <h1 className="text-center text-3xl font-extrabold text-primary">تسجيل الدخول</h1>
          <label className="grid gap-2 text-sm font-bold">
            رقم الهاتف أو البريد الإلكتروني
            <input required name="username" autoComplete="username" className={field} />
          </label>
          <label className="grid gap-2 text-sm font-bold">
            كلمة المرور
            <input required name="password" type="password" autoComplete="current-password" className={field} />
          </label>
          <Button type="submit" className="h-12 rounded-full text-base font-extrabold">دخول</Button>
          {message && <p role="status" className="text-center text-sm font-semibold text-muted-foreground">{message}</p>}
          <p className="text-center text-sm">
            لسه مش عضو؟ <Link to="/membership" className="font-bold text-primary underline">سجّل عضويتك</Link>
          </p>
        </form>
      </section>
    </SiteLayout>
  );
}