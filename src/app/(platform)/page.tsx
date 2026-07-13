import HeroSection from "@/components/home/HeroSection";
import { CategorySection } from "@/components/home/CategorySection";
import FeaturedItemsSection from "@/components/home/FeaturedItemsSection";
import ViewedItemsSection from "@/components/home/ViewedItemsSection";
import FewIdeasSection from "@/components/home/FewIdeasSection";
import MobileAppDownload from "@/components/home/MobileAppDownload";

export default function Home() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <CategorySection />
      <FeaturedItemsSection />
      <ViewedItemsSection />
      <FewIdeasSection />
      <MobileAppDownload />
    </div>
  );
}
