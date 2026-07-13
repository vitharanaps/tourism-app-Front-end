"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getViewedItems, setViewedItems, ViewedItem } from "@/lib/viewedStorage";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default function ViewedItemsSection() {
  const [items, setItems] = useState<ViewedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function syncViewedItems() {
      try {
        const localItems = getViewedItems();
        if (localItems.length === 0) {
          setItems([]);
          setLoading(false);
          return;
        }

        // Fetch latest details and active status from DB
        const payload = localItems.map(item => ({ id: item.id, type: item.type }));
        const activeItemsFromDb = await api.getViewedItemsDetails(payload);

        // Map viewedAt from localItems to the fetched DB items to preserve order/timestamps
        const mergedItems: ViewedItem[] = activeItemsFromDb.map((dbItem: any) => {
          const matchedLocal = localItems.find(
            (local) => local.id.toString() === dbItem.id.toString() && local.type === dbItem.type
          );
          return {
            ...dbItem,
            viewedAt: matchedLocal ? matchedLocal.viewedAt : Date.now(),
          };
        });

        // Sort by viewedAt descending (newest first)
        mergedItems.sort((a, b) => b.viewedAt - a.viewedAt);

        setItems(mergedItems);
        
        // Sync localStorage with active items (avoiding infinite loops by updating directly without dispatching if possible, or using a simple localStorage write)
        localStorage.setItem('tour_app_viewed_items', JSON.stringify(mergedItems));
      } catch (err) {
        console.error("Failed to sync viewed items from database:", err);
        // Fallback to local storage items if API fails
        setItems(getViewedItems());
      } finally {
        setLoading(false);
      }
    }

    syncViewedItems();

    const refresh = () => {
      // Re-sync from DB when storage changes (e.g. from single product page)
      syncViewedItems();
    };

    window.addEventListener('viewedItemsUpdated', refresh);
    return () => window.removeEventListener('viewedItemsUpdated', refresh);
  }, []);

  if (loading || items.length === 0) return null;


  return (
    <section className="py-12 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Viewed Items</h2>
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
          {items.map((item) => (
            <Link
              key={`${item.type}-${item.id}`}
              href={item.type === "listing" ? `/singleProduct/${item.id}` : `/single-tour/${item.id}`}
              className="shrink-0"
            >
              <Card className="w-64 group hover:shadow-xl transition-all cursor-pointer overflow-hidden border-2 hover:border-primary/50">
                <div className="relative h-40 bg-muted">
                  {item.image ? (
                    <img src={item.image} alt={item.title || ""} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">
                      {item.type === "listing" ? "Listing" : "Tour"}
                    </div>
                  )}
                </div>
                <CardHeader className="pb-2">
                  <h3 className="font-semibold line-clamp-2">{item.title || "Item"}</h3>
                  {item.city && (
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 mr-1" />{item.city}
                    </div>
                  )}
                </CardHeader>
                <CardContent className="pt-0">
                  {item.price != null && (
                    <span className="font-bold text-primary">{formatPrice(item.price, item.currency)}</span>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
