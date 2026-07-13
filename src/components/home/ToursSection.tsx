"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useWishlist } from "@/contexts/WishlistContext";

import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Loader2 } from "lucide-react";

import {
  Star,
  MapPin,
  Heart,
  Eye,
  Navigation,
  Users,
  Calendar,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { format, differenceInDays } from "date-fns";

export default function ToursSection() {
  const [tours, setTours] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { wishlistIds, toggleWishlist } = useWishlist();

  useEffect(() => {
    api
      .getExploreTours({ limit: 8 })
      .then((data) => {
        const toursData = Array.isArray(data) ? data : data?.tours || data?.data || [];
        setTours(toursData.slice(0, 8));
      })
      .catch((error) => {
        console.error("Error fetching tours:", error);
        setTours([]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }

  if (tours.length === 0) return null;

  return (
    <section className="py-16 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Ready-Made Tour Seat Bookings
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Book your seat on exciting tours and explore amazing destinations
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tours.map((tour) => {
            const schedules = tour.schedules || [];
            const nextSchedule =
              schedules.find((s: any) => s.status === "active") ||
              schedules[0];
            const availableSeats = nextSchedule
              ? nextSchedule.total_seats - nextSchedule.booked_seats
              : 0;
            
            // Calculate days
            let days = tour.number_of_days || 1;
            if (nextSchedule?.start_date && nextSchedule?.end_date) {
              const startDate = new Date(nextSchedule.start_date);
              const endDate = new Date(nextSchedule.end_date);
              days = differenceInDays(endDate, startDate) + 1;
            }

            return (
              <Card
                key={tour.id}
                className="group hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border-2 hover:border-teal-500/50"
              >
                <div className="relative">
                  <img
                    src={tour.images?.[0] || "/placeholder.jpg"}
                    alt={tour.title}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                  />

                  <Button
                    variant="ghost"
                    size="icon"
                    className={`absolute top-3 right-3 bg-white/90 hover:bg-white dark:bg-gray-900/90 dark:hover:bg-gray-900 ${
                      wishlistIds.has(tour.id) ? "text-red-500" : ""
                    }`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      // Note: Wishlist currently only supports listings, not tours
                      // This will show a message if user tries to add tour to wishlist
                      toggleWishlist(tour.id);
                    }}
                  >
                    <Heart
                      className={`h-5 w-5 ${
                        wishlistIds.has(tour.id) ? "fill-current" : ""
                      }`}
                    />
                  </Button>

                  <Badge className="absolute top-3 left-3 bg-teal-500 text-white">
                    Tour
                  </Badge>
                </div>
                <Link href={`/single-tour/${tour.id}`}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg line-clamp-2 group-hover:text-teal-600 transition-colors">
                      {tour.title}
                    </CardTitle>

                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 gap-2 mt-2">
                      <Navigation className="h-4 w-4" />
                      <span className="truncate">{tour.from_location}</span>
                      <span>→</span>
                      <MapPin className="h-4 w-4" />
                      <span className="truncate">{tour.to_location}</span>
                    </div>
                  </CardHeader>
                </Link>

                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {nextSchedule && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {format(new Date(nextSchedule.start_date), "MMM dd")} -{" "}
                          {format(new Date(nextSchedule.end_date), "MMM dd, yyyy")}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-teal-600" />
                        <span className="text-sm font-medium">
                          {availableSeats} seats available
                        </span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {days} {days === 1 ? "Day" : "Days"}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t">
                      <div>
                        <p className="text-2xl font-bold text-teal-600">
                          {formatPrice(tour.price_per_seat || 0)}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          per seat • {tour.currency || "USD"}
                        </p>
                      </div>
                      {tour.rating && (
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">
                            {Number(tour.rating).toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>

                    <Link href={`/single-tour/${tour.id}`}>
                      <Button className="w-full" size="sm">
                        Book Seats
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center mt-8">
          <Link href="/explore-tours">
            <Button variant="outline" size="lg">
              <Eye className="h-4 w-4 mr-2" />
              View All Tours
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
