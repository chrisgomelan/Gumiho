import {
  fetchTrendingKDramas,
  fetchTrendingWestern,
  fetchTopRatedGlobal,
} from "@/lib/series-api";
import { HeroBanner } from "@/components/HeroBanner";
import { ContinueWatchingRow } from "@/components/ContinueWatchingRow";
import { HomeSection } from "@/components/HomeSection";
import { HomeFilterSection } from "@/components/HomeFilterSection";

export default async function HomePage() {
  const [kdramas, western, topRated] = await Promise.all([
    fetchTrendingKDramas(),
    fetchTrendingWestern(),
    fetchTopRatedGlobal(),
  ]);

  const featuredItems = [
    kdramas[0],
    western[0],
    kdramas[1],
    western[1],
  ].filter(Boolean);

  return (
    <div>
      {/* Full-bleed Editorial Hero */}
      {featuredItems.length > 0 && <HeroBanner items={featuredItems} />}

      {/* Calm Content Sections */}
      <div className="mx-auto max-w-6xl space-y-16 sm:space-y-20 px-4 py-12 sm:px-8 sm:py-16">
        <ContinueWatchingRow />

        <HomeSection
          eyebrow="Korean Dramas"
          title="Popular K-Dramas"
          viewAllHref="/kdramas"
          items={kdramas}
        />

        <HomeSection
          eyebrow="American Shows"
          title="Stories from the US"
          viewAllHref="/american"
          items={western}
        />

        <HomeFilterSection
          initialKDramas={kdramas}
          initialWestern={western}
          initialTopRated={topRated}
        />
      </div>
    </div>
  );
}
