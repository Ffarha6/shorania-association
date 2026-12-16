import { createFileRoute } from "@tanstack/react-router";
import { HandCoins } from "lucide-react";

import { CampaignCard, PageHero } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { campaigns } from "@/lib/data";
import { useScrollReveal } from "@/lib/reveal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/campaigns/")({
  head: () => seo("حملات التبرع", "حملات جمعية أبناء الشورانية: شنط رمضان، علاج المرضى، كفالة الأسر، تحفيظ القرآن والحالات الطارئة."),
  component: Campaigns,
});

function Campaigns() {
  useScrollReveal();
  return (
    <SiteLayout>
      <PageHero icon={HandCoins} title="حملات التبرع" desc="لكل حملة صفحة مستقلة توضّح الهدف وما تم جمعه والمبلغ المتبقي." />
      <section className="wrap grid gap-6 py-12 md:grid-cols-2 lg:grid-cols-3">
        {campaigns.map((c) => (
          <CampaignCard key={c.id} c={c} />
        ))}
      </section>
    </SiteLayout>
  );
}