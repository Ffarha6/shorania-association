import { Link } from "@tanstack/react-router";
import { HandHeart, Heart, Mail, MapPin, Menu, MessageCircle, Phone, User, X } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { contact } from "@/lib/data";

import { Logo } from "./parts";

const nav = [
  { to: "/", label: "الرئيسية" },
  { to: "/about", label: "عن الجمعية" },
  { to: "/services", label: "الخدمات" },
  { to: "/campaigns", label: "الحملات" },
  { to: "/quran", label: "تحفيظ القرآن" },
  { to: "/hamlets", label: "النجوع" },
  { to: "/news", label: "الأخبار" },
  { to: "/contact", label: "تواصل معنا" },
] as const;

const quick = [
  { to: "/request-help", label: "طلب مساعدة" },
  { to: "/membership", label: "عضوية الجمعية" },
  { to: "/volunteer", label: "التطوع" },
  { to: "/donate", label: "تبرع الآن" },
  { to: "/login", label: "تسجيل الدخول" },
] as const;

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="wrap flex h-20 items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <Logo className="size-11 sm:size-14" />
            <span className="min-w-0 font-display leading-tight">
              <span className="block text-sm font-extrabold text-primary sm:text-lg">جمعية أبناء الشورانية</span>
              <span className="block text-sm font-bold text-olive">للتنمية</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="التنقل الرئيسي">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.to === "/" }}
                className="whitespace-nowrap rounded-full px-2 py-2 text-[13px] font-semibold 2xl:px-3.5 2xl:text-sm text-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground"
                activeProps={{ className: "bg-accent text-accent-foreground" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Button asChild variant="outline" className="hidden h-11 rounded-full border-primary/40 px-4 font-bold text-primary sm:inline-flex">
              <Link to="/login">
                <User className="size-4" /> تسجيل الدخول
              </Link>
            </Button>
            <Button asChild className="h-11 rounded-full px-5 font-bold">
              <Link to="/donate">
                <Heart className="size-4" /> تبرع الآن
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-11 xl:hidden"
              aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </Button>
          </div>
        </div>
        {open && (
          <nav className="border-t border-border bg-background xl:hidden" aria-label="قائمة الجوال">
            <div className="wrap grid grid-cols-2 gap-2 py-4">
              {[...nav, ...quick].map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-muted px-4 py-3 text-sm font-semibold text-foreground"
                >
                  {n.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-primary-deep text-primary-foreground">
        <div className="wrap grid grid-cols-2 gap-x-4 gap-y-10 py-14 md:gap-x-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-3">
              <span className="grid size-16 place-items-center rounded-2xl bg-background p-1.5">
                <Logo className="size-full" />
              </span>
              <p className="font-display text-lg font-extrabold leading-tight">
                جمعية أبناء الشورانية
                <br />
                للتنمية
              </p>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-7 opacity-80">
              نخدم أهلنا في الشورانية ونجوعها: دعم الأسر المستحقة، علاج المرضى، تحفيظ القرآن الكريم، ومبادرات موسمية على مدار العام.
            </p>
          </div>
          <FooterCol title="روابط سريعة" items={nav.slice(1, 7)} />
          <FooterCol title="شارك معنا" items={quick} />
          <div className="col-span-2 md:col-span-1">
            <h3 className="mb-4 text-base font-bold">تواصل معنا</h3>
            <ul className="grid gap-3 text-sm opacity-90">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0" /> {contact.address}
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0" /> <span dir="ltr">{contact.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="size-4 shrink-0" /> واتساب: <span dir="ltr">{contact.whatsapp}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0" /> {contact.email}
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-sidebar-border">
          <div className="wrap pb-24 pt-5 text-center text-xs opacity-75 sm:pb-5">
            <p>© 2026 جمعية أبناء الشورانية للتنمية — جميع الحقوق محفوظة</p>
          </div>
        </div>
      </footer>

      <FloatingDonate />
    </div>
  );
}

function FloatingDonate() {
  return (
    <Link
      to="/donate"
      aria-label="تبرع الآن"
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full border border-white/20 bg-primary-deep p-2 text-white shadow-xl transition-transform hover:-translate-y-1 sm:pl-6"
    >
      <span className="relative grid size-12 place-items-center rounded-full bg-amber-400 text-emerald-950">
        <span aria-hidden className="absolute inset-0 rounded-full border-2 border-amber-400 motion-safe:animate-ping" />
        <HandHeart className="size-6 transition-transform group-hover:scale-110" />
      </span>
      <span className="hidden leading-tight sm:block">
        <span className="block text-base font-extrabold">تبرع الآن</span>
        <span className="block text-xs opacity-80">ساهم في الخير</span>
      </span>
    </Link>
  );
}

function FooterCol({
  title,
  items,
}: {
  title: string;
  items: readonly { to: (typeof nav)[number]["to"] | (typeof quick)[number]["to"]; label: string }[];
}) {
  return (
    <div>
      <h3 className="mb-4 text-base font-bold">{title}</h3>
      <ul className="grid gap-2.5 text-sm">
        {items.map((n) => (
          <li key={n.to}>
            <Link to={n.to} className="opacity-80 transition-opacity hover:opacity-100">
              {n.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}