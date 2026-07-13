"use client";
import React, { useState, useEffect, useCallback } from "react";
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
import { Search, MapPin, X, SlidersHorizontal, LayoutGrid, Map as MapIcon, Calendar, Users, Navigation } from "lucide-react";
import ListingCard from "@/components/common/ListingCard";
import TourCard from "@/components/common/TourCard";
import { formatPrice } from "@/lib/utils";
import { Listing, Category } from "@/types";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import { Label } from "@/components/ui/label";

export default function ExploreToursPage() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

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
    const [selectedCategoryId, setSelectedCategoryId] = useState(searchParams.get("categoryId") || "");
    const [priceRange, setPriceRange] = useState([
        parseInt(searchParams.get("minPrice") || "0"),
        parseInt(searchParams.get("maxPrice") || "50000")
    ]);
    const [sortBy, setSortBy] = useState(searchParams.get("sort") || "newest");

    // Tour Specific Filters
    const [tourStartLocation, setTourStartLocation] = useState(searchParams.get("tourStartLocation") || "");
    const [tourEndLocation, setTourEndLocation] = useState(searchParams.get("tourEndLocation") || "");
    const [tourDate, setTourDate] = useState(searchParams.get("tourDate") || "");
    const [tourCapacity, setTourCapacity] = useState(searchParams.get("tourCapacity") || "");


    const itemsPerPage = 12;

    // URL Synchronization
    useEffect(() => {
        const params = new URLSearchParams();
        if (searchQuery) params.set("search", searchQuery);
        if (priceRange[0] > 0) params.set("minPrice", priceRange[0].toString());
        if (priceRange[1] < 50000) params.set("maxPrice", priceRange[1].toString());
        if (sortBy !== "newest") params.set("sort", sortBy);
        if (currentPage > 1) params.set("page", currentPage.toString());
        if (selectedCategoryId) params.set("categoryId", selectedCategoryId);

        // Tour params
        if (tourStartLocation) params.set("tourStartLocation", tourStartLocation);
        if (tourEndLocation) params.set("tourEndLocation", tourEndLocation);
        if (tourDate) params.set("tourDate", tourDate);
        if (tourCapacity) params.set("tourCapacity", tourCapacity);

        // Force category = tour (though we now have specific category_id)
        // params.set("category", "tour");

        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }, [searchQuery, priceRange, sortBy, currentPage, tourStartLocation, tourEndLocation, tourDate, tourCapacity, selectedCategoryId, pathname, router]);

    // Initial Data Fetch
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
        type: "tour",
        price: parseFloat(data.price_per_seat),
        currency: data.currency || "USD",
        images: data.images || [],
        location: {
            address: "",
            city: data.from_location || "",
            country: "",
            coordinates: { lat: 0, lng: 0 },
        },
        amenities: [],
        rating: 0,
        reviewCount: 0,
        viewsCount: 0,
        bookingCount: data.booked_seats || 0,
        attributes: {},
        availability: (data.available_seats || 0) > 0,
        createdAt: new Date(data.created_at || Date.now()),
        updatedAt: new Date(data.updated_at || data.created_at || Date.now()),
        vendor: {
            businessName: ""
        },
        price_unit: "seat",
        tour_start_location: data.from_location,
        tour_end_location: data.to_location,
        tour_start_date: data.start_date,
        tour_end_date: data.end_date,
        tour_capacity: data.total_seats ? parseInt(data.total_seats) : undefined,
        booked_seats: data.booked_seats ? parseInt(data.booked_seats) : 0,
        schedule_id: data.schedule_id,
        business_name: data.business_name,
        business_badge: data.business_badge,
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
                category_id: (selectedCategoryId && selectedCategoryId !== "all") ? selectedCategoryId : undefined,
                minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
                maxPrice: priceRange[1] < 50000 ? priceRange[1] : undefined,
                tourStartLocation: tourStartLocation || undefined,
                tourEndLocation: tourEndLocation || undefined,
                tourDate: tourDate || undefined,
                tourCapacity: tourCapacity || undefined
            };

            const res = await api.getExploreTours(params);
            const tours = res?.tours || [];
            const pagination = res?.pagination;

            const mapped = tours.map((l: any) => mapListingData(l));

            if (append) {
                setListings(prev => [...prev, ...mapped]);
            } else {
                setListings(mapped);
            }

            setTotal(pagination?.total || mapped.length);
            setHasMore(pagination ? page < pagination.pages : false);
        } catch (err) {
            console.error("Failed to fetch filtered listings", err);
        } finally {
            setLoading(false);
            setIsFetchingMore(false);
        }
    }, [searchQuery, priceRange, sortBy, tourStartLocation, tourEndLocation, tourDate, tourCapacity, selectedCategoryId]);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
        fetchFilteredListings(1, false);
    }, [searchQuery, priceRange, sortBy, tourStartLocation, tourEndLocation, tourDate, tourCapacity, selectedCategoryId]);

    // Load more
    useEffect(() => {
        if (currentPage > 1) {
            fetchFilteredListings(currentPage, true);
        }
    }, [currentPage]);

    const clearFilters = () => {
        setSearchQuery("");
        setPriceRange([0, 50000]);
        setSortBy("newest");
        setTourStartLocation("");
        setTourEndLocation("");
        setTourDate("");
        setTourCapacity("");
        setSelectedCategoryId("");
        setCurrentPage(1);
    };

    // Intersection Observer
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


    console.log(listings, "listings");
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
                                placeholder="Search tours..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-12 h-14 w-full rounded-2xl border-muted dark:border-gray-700 bg-muted/20 dark:bg-gray-800/40 focus:bg-white dark:focus:bg-gray-800 transition-all text-lg font-medium ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/20 dark:text-white"
                            />
                        </div>

                        {/* Quick Actions */}
                        <div className="flex gap-2 w-full md:w-auto">
                            <Link href="/tours-map">
                                <Button
                                    variant="outline"
                                    className="h-14 rounded-2xl px-6 font-bold flex-1 md:flex-none dark:border-gray-700 dark:hover:bg-gray-800"
                                >
                                    <MapIcon className="h-5 w-5 mr-3" />
                                    Map View
                                </Button>
                            </Link>
                            <Button
                                variant="outline"
                                className="h-14 rounded-2xl px-6 font-bold flex-1 md:flex-none dark:border-gray-700 dark:hover:bg-gray-800 lg:hidden"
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
                                <h3 className="text-xl font-black dark:text-white">Tour Filters</h3>
                                <Button variant="ghost" className="text-muted-foreground dark:text-gray-400 text-xs font-bold hover:text-primary dark:hover:text-primary" onClick={clearFilters}>
                                    Clear all
                                </Button>
                            </div>

                            {/* Category Filter */}
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Category</Label>
                                <Select value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
                                    <SelectTrigger className="w-full h-12 rounded-xl bg-muted/30 border-none font-bold">
                                        <SelectValue placeholder="All Categories" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-none shadow-2xl dark:bg-gray-800 dark:text-white">
                                        <SelectItem value="all">All Categories</SelectItem>
                                        {categories.filter(c => c.name.toLowerCase().includes('tour') || c.parent_id === null).map((cat) => (
                                            <SelectItem key={cat.id} value={cat.id.toString()}>
                                                <span className="flex items-center gap-2">
                                                    <span>{cat.icon}</span>
                                                    <span>{cat.name}</span>
                                                </span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Start Location */}
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Start Location</Label>
                                <div className="relative">
                                    <Navigation className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        value={tourStartLocation}
                                        onChange={(e) => setTourStartLocation(e.target.value)}
                                        placeholder="From where?"
                                        className="pl-9 h-12 rounded-xl bg-muted/30 border-none font-bold"
                                    />
                                </div>
                            </div>

                            {/* End Location */}
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">End Location</Label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        value={tourEndLocation}
                                        onChange={(e) => setTourEndLocation(e.target.value)}
                                        placeholder="To where?"
                                        className="pl-9 h-12 rounded-xl bg-muted/30 border-none font-bold"
                                    />
                                </div>
                            </div>

                            {/* Date */}
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Preferred Date</Label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="date"
                                        value={tourDate}
                                        onChange={(e) => setTourDate(e.target.value)}
                                        className="pl-9 h-12 rounded-xl bg-muted/30 border-none font-bold block"
                                    />
                                </div>
                            </div>

                            {/* Capacity */}
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Passengers</Label>
                                <div className="relative">
                                    <Users className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="number"
                                        min="1"
                                        value={tourCapacity}
                                        onChange={(e) => setTourCapacity(e.target.value)}
                                        placeholder="Number of seats"
                                        className="pl-9 h-12 rounded-xl bg-muted/30 border-none font-bold"
                                    />
                                </div>
                            </div>

                            {/* Price Range */}
                            <div className="space-y-6 pt-4 border-t">
                                <div className="flex justify-between items-center">
                                    <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground dark:text-gray-400">Price Range</h4>
                                    <span className="text-xs font-bold bg-primary/10 dark:bg-primary/20 text-primary px-2 py-1 rounded-md">
                                        {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                                    </span>
                                </div>
                                <Slider
                                    value={priceRange}
                                    max={50000}
                                    step={100}
                                    onValueChange={setPriceRange}
                                    className="py-4"
                                />
                            </div>
                        </div>
                    </aside>

                    {/* Main Results Column */}
                    <main className="lg:col-span-3 space-y-8">

                        {/* Results Toolbar */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 bg-white dark:bg-gray-900 rounded-3xl border dark:border-gray-800 shadow-sm gap-4 transition-colors duration-300">
                            <div>
                                <h1 className="text-2xl font-black dark:text-white">{total} Tours found</h1>
                                <p className="text-muted-foreground dark:text-gray-400 text-sm font-medium">Explore the world with comfort</p>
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
                                            <TourCard listing={listing} />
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
                                    <h3 className="text-2xl font-black mb-2 dark:text-white">No tours found</h3>
                                    <p className="text-muted-foreground dark:text-gray-400 font-medium mb-8 max-w-md">We couldn't find any tours matching your current filters. Try adjusting your search criteria.</p>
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
                                    <p className="text-sm font-bold text-muted-foreground dark:text-gray-400">Discovering more tours...</p>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
