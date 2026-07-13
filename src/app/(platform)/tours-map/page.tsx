"use client";
import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { formatPrice } from "@/lib/utils";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MapPin,
  Calendar,
  Users,
  Navigation,
  Search,
  Loader2,
  Filter,
  X,
  ExternalLink,
  Star,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

// Dynamically import map component to avoid SSR issues
const ToursMap = dynamic(() => import("@/components/map/ToursMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-muted animate-pulse flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  ),
});

interface Tour {
  id: number;
  title: string;
  description: string;
  from_location: string;
  to_location: string;
  price_per_seat: number;
  currency: string;
  images: string[];
  start_date: string;
  end_date: string;
  available_seats: number;
  total_seats: number;
  booked_seats: number;
  schedule_id: number;
  rating?: number;
  review_count?: number;
}

export default function ToursMapPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [filteredTours, setFilteredTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [startLocation, setStartLocation] = useState("");
  const [endLocation, setEndLocation] = useState("");
  const [tourDate, setTourDate] = useState("");

  useEffect(() => {
    fetchTours();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [tours, searchQuery, startLocation, endLocation, tourDate]);

  const fetchTours = async () => {
    setLoading(true);
    try {
      const data = await api.getExploreTours({ limit: 100 });
      // Filter out tours starting less than 5 hours away
      const now = new Date();
      const filtered = (data || []).filter((tour: any) => {
        if (!tour.start_date) return false;
        const startDate = new Date(tour.start_date);
        const hoursUntilStart = (startDate.getTime() - now.getTime()) / (1000 * 60 * 60);
        return hoursUntilStart > 5;
      });
      setTours(filtered);
      setFilteredTours(filtered);
    } catch (error: any) {
      console.error("Failed to fetch tours:", error);
      toast.error(error?.message || "Failed to load tours");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...tours];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (tour) =>
          tour.title.toLowerCase().includes(query) ||
          tour.description.toLowerCase().includes(query) ||
          tour.from_location.toLowerCase().includes(query) ||
          tour.to_location.toLowerCase().includes(query)
      );
    }

    if (startLocation) {
      filtered = filtered.filter((tour) =>
        tour.from_location.toLowerCase().includes(startLocation.toLowerCase())
      );
    }

    if (endLocation) {
      filtered = filtered.filter((tour) =>
        tour.to_location.toLowerCase().includes(endLocation.toLowerCase())
      );
    }

    if (tourDate) {
      filtered = filtered.filter((tour) => {
        const start = new Date(tour.start_date);
        const end = new Date(tour.end_date);
        const selected = new Date(tourDate);
        return selected >= start && selected <= end;
      });
    }

    setFilteredTours(filtered);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStartLocation("");
    setEndLocation("");
    setTourDate("");
  };

  const hasActiveFilters = searchQuery || startLocation || endLocation || tourDate;

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-950" style={{ marginTop: '-4rem', paddingTop: '4rem' }}>
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b shadow-sm z-10">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Tours Map
              </h1>
              <p className="text-sm text-muted-foreground">
                Explore {filteredTours.length} tour{filteredTours.length !== 1 ? "s" : ""} on the map
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="relative"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {hasActiveFilters && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-blue-600 rounded-full"></span>
                )}
              </Button>
              <Link href="/explore-tours">
                <Button variant="outline" size="sm">
                  List View
                </Button>
              </Link>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-4 border-t">
              <Input
                placeholder="Search tours..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10"
              />
              <Input
                placeholder="Start location..."
                value={startLocation}
                onChange={(e) => setStartLocation(e.target.value)}
                className="h-10"
              />
              <Input
                placeholder="End location..."
                value={endLocation}
                onChange={(e) => setEndLocation(e.target.value)}
                className="h-10"
              />
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={tourDate}
                  onChange={(e) => setTourDate(e.target.value)}
                  className="h-10 flex-1"
                />
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearFilters}
                    className="h-10"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Map and Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Map */}
        <div className="flex-1 relative">
          {loading ? (
            <div className="h-full w-full flex items-center justify-center bg-muted">
              <div className="text-center">
                <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary mb-4" />
                <p className="text-muted-foreground">Loading tours map...</p>
              </div>
            </div>
          ) : (
            <ToursMap
              tours={filteredTours}
              selectedTour={selectedTour}
              onTourSelect={setSelectedTour}
            />
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full md:w-96 lg:w-[400px] bg-white dark:bg-gray-900 border-l overflow-y-auto">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Available Tours</h2>
              <Badge variant="secondary">{filteredTours.length}</Badge>
            </div>

            {filteredTours.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Navigation className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                  <p className="font-medium mb-2">No tours found</p>
                  <p className="text-sm text-muted-foreground">
                    {hasActiveFilters
                      ? "Try adjusting your filters"
                      : "No tours available at the moment"}
                  </p>
                  {hasActiveFilters && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearFilters}
                      className="mt-4"
                    >
                      Clear Filters
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredTours.map((tour) => (
                  <Card
                    key={tour.id}
                    className={`cursor-pointer transition-all hover:shadow-lg ${
                      selectedTour?.id === tour.id
                        ? "border-blue-500 border-2 bg-blue-50 dark:bg-blue-900/10"
                        : ""
                    }`}
                    onClick={() => setSelectedTour(tour)}
                  >
                    <CardContent className="p-4">
                      {/* Tour Image */}
                      {tour.images && tour.images.length > 0 && (
                        <div className="relative h-32 w-full mb-3 rounded-lg overflow-hidden">
                          <Image
                            src={tour.images[0]}
                            alt={tour.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}

                      {/* Tour Title */}
                      <h3 className="font-bold text-lg mb-2 line-clamp-2">{tour.title}</h3>

                      {/* Tour Details */}
                      <div className="space-y-2 mb-3">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Navigation className="h-4 w-4 text-blue-500" />
                          <span className="truncate">
                            {tour.from_location} → {tour.to_location}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 text-blue-500" />
                          <span>
                            {format(new Date(tour.start_date), "MMM dd")} -{" "}
                            {format(new Date(tour.end_date), "MMM dd, yyyy")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="h-4 w-4 text-blue-500" />
                          <span>
                            {tour.available_seats} of {tour.total_seats} seats available
                          </span>
                        </div>
                      </div>

                      {/* Price and Rating */}
                      <div className="flex items-center justify-between mb-3 pt-3 border-t">
                        <div>
                          <p className="text-xs text-muted-foreground">Price per seat</p>
                          <p className="font-bold text-lg text-blue-600">
                            {formatPrice(tour.price_per_seat)} {tour.currency}
                          </p>
                        </div>
                        {tour.rating && tour.rating > 0 && (
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-semibold">{tour.rating.toFixed(1)}</span>
                            {tour.review_count && (
                              <span className="text-xs text-muted-foreground">
                                ({tour.review_count})
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Link href={`/single-tour/${tour.id}`} className="flex-1">
                          <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700">
                            View Details
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTour(tour);
                          }}
                        >
                          <MapPin className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
