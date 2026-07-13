"use client";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, MapPin, X, SlidersHorizontal, LayoutGrid, Map as MapIcon, ChevronDown, Sparkles } from "lucide-react";
import ListingCard from "@/components/common/ListingCard";
import Pagination from "@/components/common/Pagination";
import { formatPrice } from "@/lib/utils";
import { Listing, Category } from "@/types";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export default function ExplorePage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // State
  // State
  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filters State
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [selectedCity, setSelectedCity] = useState(searchParams.get("city") || "all");
  const [priceRange, setPriceRange] = useState([
    parseInt(searchParams.get("minPrice") || "0"),
    parseInt(searchParams.get("maxPrice") || "5000")
  ]);
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "newest");

  const itemsPerPage = 9;

  // URL Synchronization
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    if (selectedCity !== "all") params.set("city", selectedCity);
    if (priceRange[0] > 0) params.set("minPrice", priceRange[0].toString());
    if (priceRange[1] < 5000) params.set("maxPrice", priceRange[1].toString());
    if (sortBy !== "newest") params.set("sort", sortBy);
    if (currentPage > 1) params.set("page", currentPage.toString());

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [searchQuery, selectedCategory, selectedCity, priceRange, sortBy, currentPage, pathname, router]);

  // Initial Data Fetch (Categories & Cities)
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [cats, cityList] = await Promise.all([
          api.getCategories(),
          api.getUniqueCities()
        ]);
        setCategories(cats);
        setCities(cityList);
      } catch (err) {
        console.error("Failed to fetch metadata", err);
      }
    };
    fetchMetadata();
  }, []);

  const mapListingData = (data: any): Listing => ({
    id: data.id,
    vendorId: data.vendor_id,
    title: data.title,
    description: data.description,
    type: data.type,
    price: parseFloat(data.price),
    currency: data.currency || "USD",
    images: data.images || [],
    location: {
      address: data.address,
      city: data.city,
      country: data.country,
      coordinates: { lat: parseFloat(data.lat), lng: parseFloat(data.lng) },
    },
    amenities: data.amenities || [],
    rating: parseFloat(data.avg_rating) || 0,
    reviewCount: parseInt(data.review_count) || 0,
    viewsCount: parseInt(data.views_count) || 0,
    bookingCount: parseInt(data.booking_count) || 0,
    attributes: {},
    availability: true,
    createdAt: new Date(data.created_at),
    updatedAt: new Date(data.updated_at || data.created_at),
    vendor: {
      businessName: data.business_name
    },
    price_unit: data.price_unit
  });

  const fetchFilteredListings = useCallback(async (page: number, append: boolean = false) => {
    if (append) setIsFetchingMore(true);
    else setLoading(true);

    try {
      const params: any = {
        page: page,
        limit: itemsPerPage,
        sort: sortBy,
        search: searchQuery || undefined,
        category: selectedCategory !== "all" ? selectedCategory : undefined,
        city: selectedCity !== "all" ? selectedCity : undefined,
        minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
        maxPrice: priceRange[1] < 5000 ? priceRange[1] : undefined,
      };

      const res = await api.getExploreListings(params);
      const mapped = res.listings.map((l: any) => mapListingData(l));

      if (append) {
        setListings(prev => [...prev, ...mapped]);
      } else {
        setListings(mapped);
      }

      setTotal(res.total);
      setHasMore(res.listings.length === itemsPerPage);
    } catch (err) {
      console.error("Failed to fetch filtered listings", err);
    } finally {
      setLoading(false);
      setIsFetchingMore(false);
    }
  }, [searchQuery, selectedCategory, selectedCity, priceRange, sortBy]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
    fetchFilteredListings(1, false);
  }, [searchQuery, selectedCategory, selectedCity, priceRange, sortBy]);

  // Load more when currentPage changes (if > 1)
  useEffect(() => {
    if (currentPage > 1) {
      fetchFilteredListings(currentPage, true);
    }
  }, [currentPage]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedCity("all");
    setPriceRange([0, 5000]);
    setSortBy("newest");
    setCurrentPage(1);
  };

  // Intersection Observer for Infinite Scroll
  const observerTarget = React.useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && !isFetchingMore) {
          setCurrentPage(prev => prev + 1);
        }
      },
      { threshold: 1.0 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loading, isFetchingMore]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 transition-colors duration-300 text-foreground">
      {/* Search Header */}
      <div className="bg-white dark:bg-gray-900 border-b dark:border-gray-800 sticky top-0 z-40 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            {/* Main Search Input */}
            <div className="relative flex-1 w-full group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none group-focus-within:text-primary transition-colors">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
              <Input
                placeholder="Where are you going?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 w-full rounded-2xl border-muted dark:border-gray-700 bg-muted/20 dark:bg-gray-800/40 focus:bg-white dark:focus:bg-gray-800 transition-all text-lg font-medium ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/20 dark:text-white"
              />
            </div>

            {/* Quick Actions */}
            <div className="flex gap-2 w-full md:w-auto">
              <Button
                variant="outline"
                className="h-14 rounded-2xl px-6 font-bold flex-1 md:flex-none dark:border-gray-700 dark:hover:bg-gray-800"
                onClick={() => setShowMobileFilters(!showMobileFilters)}
              >
                <SlidersHorizontal className="h-5 w-5 mr-3" />
                Filters
              </Button>
              <Button className="h-14 rounded-2xl px-8 font-black shadow-lg shadow-primary/20 flex-1 md:flex-none">
                Search
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-10">

          {/* Sidebar Filters (Desktop) */}
          <aside className="hidden lg:block space-y-8 h-fit sticky top-32">
            <div className="space-y-6 bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border dark:border-gray-800 shadow-sm transition-colors duration-300">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black dark:text-white">Filters</h3>
                <Button variant="ghost" className="text-muted-foreground dark:text-gray-400 text-xs font-bold hover:text-primary dark:hover:text-primary" onClick={clearFilters}>
                  Clear all
                </Button>
              </div>

              {/* Location Select */}
              <div className="space-y-4">
                <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground dark:text-gray-400">Location</h4>
                <Select value={selectedCity} onValueChange={setSelectedCity}>
                  <SelectTrigger className="h-12 rounded-xl bg-muted/30 dark:bg-gray-800/50 border-none font-bold dark:text-gray-200">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <SelectValue placeholder="All Cities" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl dark:bg-gray-800 dark:text-white">
                    <SelectItem value="all">Everywhere</SelectItem>
                    {cities.map(city => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Category Filter */}
              <div className="space-y-4">
                <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground dark:text-gray-400">Category</h4>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant={selectedCategory === 'all' ? 'default' : 'outline'}
                    className={`h-11 rounded-xl font-bold justify-start dark:border-gray-700 ${selectedCategory === 'all' ? 'shadow-lg shadow-primary/20' : 'dark:hover:bg-gray-800 dark:text-gray-300'}`}
                    onClick={() => setSelectedCategory('all')}
                  >
                    All Types
                  </Button>
                  {categories.map((cat) => (
                    <Button
                      key={cat.id}
                      variant={selectedCategory === cat.slug ? 'default' : 'outline'}
                      className={`h-11 rounded-xl font-bold justify-start overflow-hidden dark:border-gray-700 ${selectedCategory === cat.slug ? 'shadow-lg shadow-primary/20' : 'dark:hover:bg-gray-800 dark:text-gray-300'}`}
                      onClick={() => setSelectedCategory(cat.slug)}
                    >
                      <span className="truncate">{cat.name}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground dark:text-gray-400">Price Range</h4>
                  <span className="text-xs font-bold bg-primary/10 dark:bg-primary/20 text-primary px-2 py-1 rounded-md">
                    {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                  </span>
                </div>
                <Slider
                  value={priceRange}
                  max={5000}
                  step={50}
                  onValueChange={setPriceRange}
                  className="py-4"
                />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-muted-foreground dark:text-gray-500">Min Price</label>
                    <div className="bg-muted/30 dark:bg-gray-800/50 h-10 px-3 flex items-center rounded-lg font-bold text-sm dark:text-gray-300">{formatPrice(priceRange[0])}</div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-muted-foreground dark:text-gray-500">Max Price</label>
                    <div className="bg-muted/30 dark:bg-gray-800/50 h-10 px-3 flex items-center rounded-lg font-bold text-sm dark:text-gray-300">{formatPrice(priceRange[1])}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Support Card */}
            <div className="bg-gradient-to-br from-primary to-primary-foreground p-8 rounded-[2.5rem] text-white space-y-4 relative overflow-hidden group">
              <Sparkles className="h-12 w-12 absolute -top-2 -right-2 opacity-20 transform group-hover:rotate-12 transition-transform" />
              <h4 className="text-xl font-black leading-tight">Need a customized itinerary?</h4>
              <p className="text-white/80 text-sm font-medium">Our travel experts can help you plan the perfect trip.</p>
              <Button className="w-full bg-white text-primary font-black rounded-xl hover:bg-white/90">
                Contact Experts
              </Button>
            </div>
          </aside>

          {/* Main Results Column */}
          <main className="lg:col-span-3 space-y-8">

            {/* Results Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 bg-white dark:bg-gray-900 rounded-3xl border dark:border-gray-800 shadow-sm gap-4 transition-colors duration-300">
              <div>
                <h1 className="text-2xl font-black dark:text-white">{total} Experiences found</h1>
                <p className="text-muted-foreground dark:text-gray-400 text-sm font-medium">Discovery based on your preference</p>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[180px] h-12 rounded-2xl bg-muted/30 dark:bg-gray-800/50 border-none font-bold dark:text-gray-200">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-none shadow-2xl dark:bg-gray-800 dark:text-white">
                    <SelectItem value="newest">Latest Added</SelectItem>
                    <SelectItem value="price_low">Price: Low to High</SelectItem>
                    <SelectItem value="price_high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex bg-muted/30 dark:bg-gray-800/50 p-1 rounded-2xl">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="icon"
                    className="h-10 w-10 rounded-xl dark:text-gray-400 dark:hover:text-white"
                    onClick={() => setViewMode("grid")}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "map" ? "default" : "ghost"}
                    size="icon"
                    className="h-10 w-10 rounded-xl dark:text-gray-400 dark:hover:text-white"
                    onClick={() => setViewMode("map")}
                  >
                    <MapIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Listings Grid */}
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 min-h-[600px] place-content-start"
                >
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="space-y-4">
                      <div className="aspect-[4/3] bg-muted dark:bg-gray-800 animate-pulse rounded-[2.5rem]" />
                      <div className="h-4 w-2/3 bg-muted dark:bg-gray-800 animate-pulse rounded-full" />
                      <div className="h-4 w-1/2 bg-muted dark:bg-gray-800 animate-pulse rounded-full" />
                    </div>
                  ))}
                </motion.div>
              ) : listings.length > 0 ? (
                <motion.div
                  key="grid"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8"
                >
                  {listings.map((listing) => (
                    <motion.div
                      key={listing.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ListingCard listing={listing} />
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-24 px-4 text-center bg-white dark:bg-gray-900 rounded-[3rem] border dark:border-gray-800 shadow-sm transition-colors duration-300"
                >
                  <div className="h-24 w-24 bg-muted/50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                    <Search className="h-10 w-10 text-muted-foreground dark:text-gray-500" />
                  </div>
                  <h3 className="text-2xl font-black mb-2 dark:text-white">No listings found</h3>
                  <p className="text-muted-foreground dark:text-gray-400 font-medium mb-8 max-w-md">We couldn't find any listings matching your current filters. Try adjusting your search criteria.</p>
                  <Button variant="default" className="rounded-2xl h-12 px-8 font-black shadow-lg shadow-primary/20" onClick={clearFilters}>
                    Reset all filters
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Infinite Scroll Sentinel */}
            {!loading && hasMore && (
              <div ref={observerTarget} className="flex justify-center py-12">
                <div className="flex flex-col items-center gap-4">
                  <div className="h-8 w-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                  <p className="text-sm font-bold text-muted-foreground dark:text-gray-400">Discovering more experiences...</p>
                </div>
              </div>
            )}

            {!hasMore && listings.length > 0 && (
              <div className="text-center py-12 text-muted-foreground dark:text-gray-500 font-medium">
                You've discovered all the experiences! ✨
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Overlay */}
      <AnimatePresence>
        {showMobileFilters && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="absolute bottom-0 inset-x-0 bg-white dark:bg-gray-900 rounded-t-[3rem] p-8 max-h-[90vh] overflow-y-auto transition-colors duration-300"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black dark:text-white">All Filters</h3>
                <Button variant="ghost" size="icon" className="rounded-full dark:text-gray-400" onClick={() => setShowMobileFilters(false)}>
                  <X className="h-6 w-6" />
                </Button>
              </div>

              <div className="space-y-10 pb-12">
                <div className="space-y-4">
                  <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground dark:text-gray-400">Location</h4>
                  <Select value={selectedCity} onValueChange={setSelectedCity}>
                    <SelectTrigger className="h-14 rounded-2xl bg-muted/30 dark:bg-gray-800/50 border-none font-bold dark:text-gray-200">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-primary" />
                        <SelectValue placeholder="All Cities" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-none shadow-2xl dark:bg-gray-800 dark:text-white">
                      <SelectItem value="all">Everywhere</SelectItem>
                      {cities.map(city => (
                        <SelectItem key={city} value={city}>{city}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground dark:text-gray-400">Category</h4>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant={selectedCategory === 'all' ? 'default' : 'outline'}
                      className={`h-12 px-6 rounded-2xl font-bold dark:border-gray-700 ${selectedCategory === 'all' ? '' : 'dark:text-gray-300 dark:hover:bg-gray-800'}`}
                      onClick={() => setSelectedCategory('all')}
                    >
                      All Types
                    </Button>
                    {categories.map((cat) => (
                      <Button
                        key={cat.id}
                        variant={selectedCategory === cat.slug ? 'default' : 'outline'}
                        className={`h-12 px-6 rounded-2xl font-bold dark:border-gray-700 ${selectedCategory === cat.slug ? '' : 'dark:text-gray-300 dark:hover:bg-gray-800'}`}
                        onClick={() => setSelectedCategory(cat.slug)}
                      >
                        {cat.name}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground dark:text-gray-400">Price Range</h4>
                    <span className="text-sm font-black text-primary">
                      {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                    </span>
                  </div>
                  <Slider
                    value={priceRange}
                    max={5000}
                    step={50}
                    onValueChange={setPriceRange}
                    className="py-4"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Button variant="outline" className="h-14 rounded-2xl font-bold dark:border-gray-700 dark:text-gray-300" onClick={clearFilters}>
                    Clear All
                  </Button>
                  <Button className="h-14 rounded-2xl font-black shadow-lg shadow-primary/20" onClick={() => setShowMobileFilters(false)}>
                    Show {total} Results
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
