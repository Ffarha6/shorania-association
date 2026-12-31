import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { SiteLayout } from "@/components/site/SiteLayout";
import VolunteerSection from "@/features/volunteer/VolunteerApp";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/volunteer")({
  head: () => seo("التطوع", "سجّل كمتطوع في جمعية أبناء الشورانية وشارك في التجهيز والتوزيع والقوافل الطبية والتعليم."),
  component: Volunteer,
});

function Volunteer() {
  // البرنامج بيستخدم localStorage، فبنعرضه في المتصفح بس
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <SiteLayout>
      <div className="in-site">{mounted && <VolunteerSection />}</div>
    </SiteLayout>
  );
}