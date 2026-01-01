"use client";
import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Map, List, X } from "lucide-react";
import ListingCard from "@/components/common/ListingCard";
import Pagination from "@/components/common/Pagination";
import PageHeader from "@/components/common/PageHeader";
import { formatPrice } from "@/lib/utils";
import { Listing } from "@/types";
import { api } from "@/lib/api";

export default function ExplorePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const itemsPerPage = 12;

  useEffect(() => {
    async function fetchListings() {
      try {
        const data = await api.getListings();
        // Map backend data to frontend Listing type
        const mappedListings: Listing[] = data.map((item: any) => ({
          id: item.id,
          vendorId: item.vendor_id,
          title: item.title,
          description: item.description,
          type: item.type,
          price: parseFloat(item.price),
          currency: item.currency || "USD",
          images: item.images || [],
          location: {
            address: item.address,
            city: item.city,
            country: item.country,
            coordinates: {
              lat: item.lat,
              lng: item.lng,
            },
          },
          amenities: item.amenities || [],
          rating: 4.5, // Placeholder/Default
          reviewCount: 0, // Placeholder
          attributes: {},
          availability: true,
          createdAt: new Date(item.created_at),
          updatedAt: new Date(item.updated_at || item.created_at),
        }));
        setListings(mappedListings);
      } catch (err) {
        console.error("Failed to fetch listings", err);
      } finally {
        setLoading(false);
      }
    }
    fetchListings();
  }, []);

  const totalPages = Math.ceil(listings.length / itemsPerPage);

  const currentListings = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return listings.slice(startIndex, endIndex);
  }, [currentPage, listings]);

  return (
    <div className="bg-background">
      <PageHeader
        title="Explore Experiences"
        subtitle="Find your next adventure from thousands of listings worldwide."
      />

      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-1 mb-8 lg:mb-0">
            <Card>
              <CardContent className="p-6 space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Search</h3>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input placeholder="Keywords..." className="pl-10" />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">Listing Type</h3>
                  <div className="space-y-2">
                    {["hotel", "activity", "restaurant", "vehicle"].map(
                      (type) => (
                        <div key={type} className="flex items-center space-x-2">
                          <Checkbox id={type} />
                          <Label htmlFor={type} className="capitalize">
                            {type}
                          </Label>
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Price Range</h3>
                  <Slider
                    defaultValue={[0, 1000]}
                    max={1000}
                    step={10}
                    onValueChange={setPriceRange}
                  />
                  <div className="flex justify-between text-sm text-muted-foreground mt-2">
                    <span>{formatPrice(priceRange[0])}</span>
                    <span>{formatPrice(priceRange[1])}</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">Rating</h3>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Any rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="4.5">4.5+ stars</SelectItem>
                      <SelectItem value="4">4+ stars</SelectItem>
                      <SelectItem value="3.5">3.5+ stars</SelectItem>
                      <SelectItem value="3">3+ stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button className="w-full">
                  <X className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-3">
            <div className="flex justify-between items-center mb-6">
              <p className="text-muted-foreground">
                {listings?.length} results found
              </p>
              <div className="flex items-center gap-2">
                <Select defaultValue="recommended">
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recommended">Recommended</SelectItem>
                    <SelectItem value="price_asc">
                      Price: Low to High
                    </SelectItem>
                    <SelectItem value="price_desc">
                      Price: High to Low
                    </SelectItem>
                    <SelectItem value="rating">Top Rated</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant={viewMode === "grid" ? "default" : "outline"}
                  size="icon"
                  onClick={() => setViewMode("grid")}
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "map" ? "default" : "outline"}
                  size="icon"
                  onClick={() => setViewMode("map")}
                >
                  <Map className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {loading ? (
              <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600 dark:text-gray-400">Loading...</p>
                </div>
              </div>
            ) : viewMode === "grid" ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {currentListings.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))}
                </div>
                <div className="mt-8">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              </>
            ) : (
              <Card className="h-[700px]">
                <CardContent className="p-0 h-full flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <Map className="h-16 w-16 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold">Map View</h3>
                    <p>Map functionality will be implemented here.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
