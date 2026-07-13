"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useWishlist } from "@/contexts/WishlistContext";

import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Loader2 } from "lucide-react";

import { Star, MapPin, Heart, Eye } from "lucide-react";
import { formatPrice } from "@/lib/utils";

function getTypeColor(type: string) {
  switch (type) {
    case "hotel":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    case "activity":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "restaurant":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    case "vehicle":
      return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  }
}

export default function FeaturedProducts() {
  const [featuredListings, setFeaturedListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { wishlistIds, toggleWishlist } = useWishlist();

  useEffect(() => {
    api
      .getHomeFeaturedListings()
      .then((data) => {
        // Get top 8 featured listings
        const sorted = data
          .map((listing: any) => ({
            id: listing.id,
            title: listing.title,
            image: listing.images?.[0] || "/placeholder.jpg",
            type: listing.type,
            location: listing.city || listing.address,
            rating: Number(listing.avg_rating || 0),
            reviewCount: listing.review_count || 0,
            price: listing.price,
            vendor: listing.business_name,
            priceUnit: listing.price_unit,
          }))
          .sort((a: any, b: any) => b.rating - a.rating)
          .slice(0, 8);

        setFeaturedListings(sorted);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }

  if (featuredListings.length === 0) return null;

  return (
    <section className="py-16 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Featured Products
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Discover our handpicked selection of top-rated experiences
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredListings.map((listing) => (
            <Card
              key={listing.id}
              className="group hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border-2 hover:border-primary/50"
            >
              <div className="relative">
                <img
                  src={listing.image}
                  alt={listing.title}
                  className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                />

                <Button
                  variant="ghost"
                  size="icon"
                  className={`absolute top-3 right-3 bg-white/90 hover:bg-white dark:bg-gray-900/90 dark:hover:bg-gray-900 ${
                    wishlistIds.has(listing.id) ? "text-red-500" : ""
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleWishlist(listing.id);
                  }}
                >
                  <Heart
                    className={`h-5 w-5 ${
                      wishlistIds.has(listing.id) ? "fill-current" : ""
                    }`}
                  />
                </Button>

                <Badge
                  className={`absolute top-3 left-3 ${getTypeColor(
                    listing.type
                  )}`}
                >
                  {listing.type}
                </Badge>
              </div>
              <Link href={`/singleProduct/${listing.id}`}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors">
                    {listing.title}
                  </CardTitle>

                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="h-4 w-4 mr-1" />
                    {listing.location}
                  </div>
                </CardHeader>
              </Link>

              <CardContent className="pt-0">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">
                      {listing.rating.toFixed(1)}
                    </span>
                    <span className="text-gray-500 text-sm">
                      ({listing.reviewCount})
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                      {formatPrice(listing.price)}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {" "}
                      /{" "}
                      {listing.priceUnit === "two_portion"
                        ? "two portions"
                        : listing.priceUnit || "night"}
                    </span>
                  </div>
                </div>

                <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  by {listing.vendor}
                </div>

                <Link href={`/singleProduct/${listing.id}`}>
                  <Button className="w-full" size="sm">
                    View Details
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-8">
          <Link href="/explore">
            <Button variant="outline" size="lg">
              <Eye className="h-4 w-4 mr-2" />
              View All Products
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
