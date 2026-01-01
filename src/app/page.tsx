import React from "react";
import HeroSection from "../components/home/HeroSection";
import { CategorySection } from "../components/home/CategorySection";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Star, MapPin, Heart, Eye } from "lucide-react";
import { formatPrice } from "../lib/utils";
import Link from "next/link";

export default function Home() {
  // Mock data for featured listings
  const featuredListings = [
    {
      id: "1",
      title: "Luxury Beachfront Resort",
      type: "hotel",
      price: 299,
      rating: 4.8,
      reviewCount: 124,
      location: "Maldives",
      image:
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop",
      vendor: "Paradise Hotels",
    },
    {
      id: "2",
      title: "Mountain Adventure Tour",
      type: "activity",
      price: 89,
      rating: 4.9,
      reviewCount: 89,
      location: "Swiss Alps",
      image:
        "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&h=600&fit=crop",
      vendor: "Alpine Adventures",
    },
    {
      id: "3",
      title: "Authentic Italian Cuisine",
      type: "restaurant",
      price: 45,
      rating: 4.7,
      reviewCount: 256,
      location: "Rome, Italy",
      image:
        "https://images.unsplash.com/photo-1544148103-0773bf10d330?w=800&h=600&fit=crop",
      vendor: "La Bella Vita",
    },
    {
      id: "4",
      title: "Luxury Sports Car Rental",
      type: "vehicle",
      price: 199,
      rating: 4.6,
      reviewCount: 67,
      location: "Monaco",
      image:
        "https://images.unsplash.com/photo-1493238792000-8113da705763?w=800&h=600&fit=crop",
      vendor: "Elite Motors",
    },
  ];

  const getTypeColor = (type: string) => {
    switch (type) {
      case "hotel":
        return "bg-blue-100 text-blue-800";
      case "activity":
        return "bg-green-100 text-green-800";
      case "restaurant":
        return "bg-orange-100 text-orange-800";
      case "vehicle":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen">
      <HeroSection />

      {/* Dynamic Category Section */}
      <CategorySection />

      {/* Featured Listings */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold dark:text-white text-gray-900 mb-4">
              Featured Experiences
            </h2>
            <p className="text-lg dark::text-gray-700 text-gray-600 max-w-2xl mx-auto">
              Discover handpicked experiences from our top-rated vendors around
              the world
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredListings.map((listing) => (
              <Card
                key={listing.id}
                className="group hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
              >
                <div className="relative">
                  <img
                    src={listing.image}
                    alt={listing.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-3 right-3 bg-white/80 hover:bg-white text-gray-600 hover:text-red-500"
                  >
                    <Heart className="h-4 w-4" />
                  </Button>
                  <Badge
                    className={`absolute top-3 left-3 ${getTypeColor(
                      listing.type
                    )}`}
                  >
                    {listing.type}
                  </Badge>
                </div>

                <CardHeader className="pb-2">
                  <CardTitle className="text-lg line-clamp-2">
                    {listing.title}
                  </CardTitle>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-1" />
                    {listing.location}
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{listing.rating}</span>
                      <span className="text-gray-500 text-sm">
                        ({listing.reviewCount})
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-gray-900">
                        {formatPrice(listing.price)}
                      </span>
                      <span className="text-sm text-gray-600">/night</span>
                    </div>
                  </div>

                  <div className="text-sm text-gray-600 mb-3">
                    by {listing.vendor}
                  </div>

                  <Button className="w-full" size="sm">
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href={`/explore`}>

              <Button variant="outline" size="lg" >
                <Eye className="h-4 w-4 mr-2" />
                View All Listings
              </Button>
            </Link>
          </div>
        </div>
      </section>


      {/* Become a Vendor CTA */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Share Your Business with the World
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of vendors who are growing their business with
            TourismHub. List your property, restaurant, activity, or vehicle
            rental today.
          </p>
          <div className="space-y-4 md:space-y-0 md:space-x-4 md:flex md:justify-center">
            <Link href={`/vendordashboard`}>
              <Button size="lg" variant="secondary" className="w-full md:w-auto">
                Become a Vendor
              </Button>
            </Link>

          </div>
        </div>
      </section>
    </div>
  );
}
