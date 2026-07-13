"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useWishlist } from "@/contexts/WishlistContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Heart, ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { BusinessBadge } from "../common/BusinessBadge";

function getTypeColor(type: string) {
  switch (type) {
    case "hotel": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    case "activity": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "restaurant": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    case "vehicle": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
    default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  }
}

export default function FeaturedItemsSection() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { wishlistIds, toggleWishlist } = useWishlist();

  useEffect(() => {
    api.getHomeFeaturedListings()
      .then((data) => {
        const mapped = (Array.isArray(data) ? data : []).map((l: any) => ({
          id: l.id,
          title: l.title,
          image: l.images?.[0] || "/placeholder.jpg",
          type: l.type,
          location: l.city || l.address,
          rating: Number(l.avg_rating || 0),
          reviewCount: l.review_count || 0,
          price: l.price,
          priceUnit: l.price_unit,
          vendor: l.business_name,
          businessBadge: l.business_badge,
        }));
        setItems(mapped.sort((a: any, b: any) => b.rating - a.rating).slice(0, 10));
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="py-12 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }
  if (items.length === 0) return null;

  return (
    <section className="py-12 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Featured Items</h2>
          <Link href="/explore">
            <Button variant="ghost" size="sm" className="text-primary">
              See All <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
          {items.map((item) => (
            <Link key={item.id} href={`/singleProduct/${item.id}`} className="shrink-0">
              <Card className="w-64 group hover:shadow-xl transition-all cursor-pointer overflow-hidden border-2 hover:border-primary/50">
                <div className="relative h-40">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <Badge className={`absolute top-2 left-2 ${getTypeColor(item.type)}`}>{item.type}</Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`absolute top-2 right-2 bg-white/90 hover:bg-white ${wishlistIds.has(item.id) ? "text-red-500" : ""}`}
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(item.id); }}
                  >
                    <Heart className={`h-4 w-4 ${wishlistIds.has(item.id) ? "fill-current" : ""}`} />
                  </Button>
                </div>
                <CardHeader className="pb-2">
                  <h3 className="font-semibold line-clamp-2">{item.title}</h3>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-1" />{item.location}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-muted-foreground font-medium truncate max-w-[100px]">by {item.vendor || 'Vendor'}</span>
                    <BusinessBadge badgeType={item.businessBadge} className="h-3" />
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{item.rating.toFixed(1)}</span>
                    </div>
                    <span className="font-bold text-primary">{formatPrice(item.price)}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
