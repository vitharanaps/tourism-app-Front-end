import HeroSection from "../components/home/HeroSection";
import { CategorySection } from "../components/home/CategorySection";
import HomeFeaturedListings from "@/components/home/HomeFeaturedListings";

export default function Home() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <CategorySection />
      <HomeFeaturedListings />
    </div>
  );
}
