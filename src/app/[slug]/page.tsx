"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { useSocket } from "@/contexts/SocketContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    MapPin,
    Phone,
    Mail,
    Star,
    Heart,
    Globe,
    Calendar,
    Loader2,
    Info,
    ArrowLeft,
    Search
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import { format } from "date-fns";

export default function BusinessProfile() {
    const { slug } = useParams();
    const router = useRouter();
    const [business, setBusiness] = useState<any>(null);
    const [listings, setListings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const { wishlistIds, toggleWishlist } = useWishlist();
    const { user } = useAuth();
    const { openChat } = useSocket();

    useEffect(() => {
        if (!slug) return;

        async function loadData() {
            try {
                setLoading(true);
                // Fetch business by slug
                const businessData = await api.getBusinessBySlugPublic(slug as string);

                if (businessData) {
                    const [listingsData, categoriesData] = await Promise.all([
                        api.getExploreListings({ businessId: businessData.id, limit: 50 }),
                        api.getCategories()
                    ]);

                    setBusiness(businessData);
                    setListings(listingsData.listings || []);
                    setCategories(categoriesData);
                }
            } catch (error) {
                console.error("Failed to load business data", error);
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, [slug]);

    const filteredListings = selectedCategory === "all"
        ? listings
        : listings.filter(l => l.category_slug === selectedCategory || l.type === selectedCategory);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
                <div className="text-center">
                    <Loader2 className="h-10 w-10 animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-sm text-muted-foreground animate-pulse">Loading amazing experiences...</p>
                </div>
            </div>
        );
    }

    if (!business) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
                <Card className="max-w-md w-full p-8 text-center shadow-lg rounded-3xl border-none">
                    <div className="h-20 w-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Info className="h-10 w-10 text-red-500" />
                    </div>
                    <h1 className="text-3xl font-bold mb-3">Not Found</h1>
                    <p className="text-muted-foreground mb-8">We couldn't find the business you're looking for. It might have been moved or deleted.</p>
                    <Link href="/">
                        <Button className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-lg font-semibold">
                            <ArrowLeft className="h-5 w-5 mr-2" />
                            Back to TourismHub
                        </Button>
                    </Link>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 font-outfit overflow-x-hidden">
            {/* Mini Top Bar */}
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800">
                <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="bg-blue-600 p-1.5 rounded-lg group-hover:rotate-12 transition-transform">
                            <MapPin className="h-5 w-5 text-white" />
                        </div>
                        <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">TourismHub</span>
                    </Link>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" className="rounded-full hidden md:flex items-center gap-2">
                            <Globe className="h-4 w-4" />
                            Join Us
                        </Button>
                        <Link href="/sign-in">
                            <Button className="rounded-full px-6 bg-blue-600 hover:bg-blue-700">Sign In</Button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Hero Section */}
            <div className="relative h-[25vh] md:h-[40vh] w-full overflow-hidden">
                <img
                    src={business.cover_image_url || "/images/default-cover.jpg"}
                    alt={business.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent" />

                {/* Business Header Info Overlay */}
                <div className="absolute bottom-0 left-0 w-full p-4 md:p-8 lg:p-12">
                    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-end gap-6">
                        <div className="relative group">
                            <div className="p-1 bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl relative z-10">
                                <img
                                    src={business.logo_url || "/images/default-logo.png"}
                                    alt={business.name}
                                    className="w-24 h-24 md:w-32 md:h-32 lg:w-40 lg:h-40 rounded-[1.8rem] object-cover"
                                />
                            </div>
                        </div>
                        <div className="flex-1 pb-2">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h1 className="text-3xl md:text-5xl font-extrabold text-white drop-shadow-lg">
                                    {business.name}
                                </h1>
                                <Badge className="bg-blue-600 hover:bg-blue-500 text-white border-none py-1 px-3 rounded-full text-xs font-bold uppercase tracking-wider">
                                    {business.type}
                                </Badge>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-white/90 text-sm md:text-base font-medium">
                                <div className="flex items-center gap-1.5 drop-shadow-md">
                                    <MapPin className="h-4 w-4 md:h-5 md:w-5 text-blue-400" />
                                    {business.city}, {business.country}
                                </div>
                                <div className="hidden md:flex items-center gap-1.5 drop-shadow-md">
                                    <Star className="h-4 w-4 md:h-5 md:w-5 text-yellow-400 fill-current" />
                                    <span>4.8 (120 Reviews)</span>
                                </div>
                            </div>
                        </div>
                        <div className="pb-2 hidden lg:flex gap-3">
                            <Button
                                className="rounded-full bg-white text-blue-600 hover:bg-white/90 font-bold px-8 h-12 shadow-xl"
                                onClick={() => {
                                    if (business?.owner_id) {
                                        openChat(business.owner_id, null, business.name, business.logo_url);
                                    }
                                }}
                            >
                                Contact Business
                            </Button>
                            <Button variant="outline" className="rounded-full bg-black/20 text-white border-white/30 backdrop-blur-md hover:bg-black/40 h-12 w-12 p-0">
                                <Heart className="h-5 w-5" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 md:px-8 py-10">
                <div className="flex flex-col lg:flex-row gap-10">

                    {/* Main Content Area (Left) */}
                    <div className="flex-1 min-w-0 space-y-10">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold flex items-center gap-3">
                                Our Services
                                <Badge variant="secondary" className="bg-blue-100 text-blue-600 border-none dark:bg-blue-900/30 dark:text-blue-400">
                                    {listings.length}
                                </Badge>
                            </h2>
                        </div>

                        {/* Listings Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredListings.length > 0 ? (
                                filteredListings.map((listing) => (
                                    <Link href={`/singleProduct/${listing.id}`} key={listing.id}>
                                        <Card className="group border-none shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 rounded-3xl overflow-hidden bg-white dark:bg-gray-900 h-full flex flex-col">
                                            <div className="relative aspect-[4/3] overflow-hidden">
                                                <img
                                                    src={listing.images?.[0] || "/placeholder.jpg"}
                                                    alt={listing.title}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-gray-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="absolute top-4 right-4 rounded-full bg-white/90 dark:bg-black/40 backdrop-blur-md opacity-0 group-hover:opacity-100 hover:bg-white transition-all scale-75 group-hover:scale-100"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        toggleWishlist(listing.id);
                                                    }}
                                                >
                                                    <Heart className={`h-5 w-5 ${wishlistIds.has(listing.id) ? "fill-red-500 text-red-500" : "text-gray-700 dark:text-gray-200"}`} />
                                                </Button>

                                                <div className="absolute bottom-4 left-4 flex gap-2">
                                                    <Badge className="bg-white/90 dark:bg-black/60 text-gray-900 dark:text-white border-none py-1 px-3 rounded-xl blur-none backdrop-blur-sm text-[10px] font-bold uppercase">
                                                        {listing.type}
                                                    </Badge>
                                                </div>
                                            </div>

                                            <CardHeader className="p-6 pb-2">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-1 text-xs font-bold text-blue-600 uppercase tracking-widest">
                                                        {listing.category_name || "Featured"}
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                                        <span className="text-xs font-bold">{Number(listing.avg_rating || 0).toFixed(1)}</span>
                                                    </div>
                                                </div>
                                                <CardTitle className="text-xl font-bold leading-tight line-clamp-1 min-h-[1.5rem] group-hover:text-blue-600 transition-colors">
                                                    {listing.title}
                                                </CardTitle>
                                            </CardHeader>

                                            <CardContent className="p-6 pt-2 flex-grow">
                                                <div className="flex items-center text-sm text-gray-500 mb-6">
                                                    <MapPin className="h-4 w-4 mr-1 text-gray-400 shrink-0" />
                                                    <span className="truncate">{listing.city}</span>
                                                </div>

                                                <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800 mt-auto">
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Price</p>
                                                        <div className="flex items-baseline gap-1">
                                                            <span className="text-xl font-black text-blue-600 truncate">{formatPrice(listing.price)}</span>
                                                            <span className="text-[10px] text-muted-foreground font-medium shrink-0">/ {listing.price_unit || "night"}</span>
                                                        </div>
                                                    </div>
                                                    <div className="h-10 w-10 rounded-2xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-lg shadow-blue-500/10 shrink-0">
                                                        <ArrowLeft className="h-5 w-5 rotate-180" />
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                ))
                            ) : (
                                <div className="col-span-full py-20 text-center bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-dashed border-gray-200 dark:border-gray-800">
                                    <div className="h-20 w-20 bg-gray-50 dark:bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Star className="h-10 w-10 text-gray-300" />
                                    </div>
                                    <h3 className="text-2xl font-bold mb-2">No listings found</h3>
                                    <p className="text-muted-foreground max-w-sm mx-auto">We couldn't find any listings for this category. Please try a different selection or check back later.</p>
                                    <Button
                                        variant="outline"
                                        className="mt-8 rounded-xl border-gray-200"
                                        onClick={() => setSelectedCategory("all")}
                                    >
                                        View All Listings
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT SIDEBAR - Business Info & Navigation */}
                    <aside className="lg:w-[380px] space-y-8 min-w-0">
                        {/* Search & Categories Card */}
                        <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-gray-900">
                            <CardHeader className="bg-gray-900 dark:bg-gray-800 p-6">
                                <CardTitle className="text-white text-lg">Browse Categories</CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 space-y-6">
                                <div className="relative group">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                    <input
                                        type="text"
                                        placeholder="Search services..."
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
                                    />
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Button
                                        variant={selectedCategory === "all" ? "default" : "ghost"}
                                        className={`w-full justify-start rounded-xl h-12 font-bold ${selectedCategory === "all" ? "bg-blue-600 shadow-lg shadow-blue-500/25" : "hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-600 dark:text-gray-400"}`}
                                        onClick={() => setSelectedCategory("all")}
                                    >
                                        <Globe className="h-4 w-4 mr-3" />
                                        All Services
                                    </Button>
                                    {categories
                                        .filter(cat => listings.some(l => l.category_slug === cat.slug || l.type === cat.slug))
                                        .map((cat) => (
                                            <Button
                                                key={cat.id}
                                                variant={selectedCategory === cat.slug ? "default" : "ghost"}
                                                className={`w-full justify-start rounded-xl h-12 font-bold ${selectedCategory === cat.slug ? "bg-blue-600 shadow-lg shadow-blue-500/25" : "hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-600 dark:text-gray-400"}`}
                                                onClick={() => setSelectedCategory(cat.slug)}
                                            >
                                                <span className="mr-3 text-lg opacity-80">{cat.icon || "✨"}</span>
                                                {cat.name}
                                            </Button>
                                        ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* About Card */}
                        <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-gray-900">
                            <CardHeader className="bg-blue-600 p-6">
                                <CardTitle className="text-white text-lg">Business Info</CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 space-y-6">
                                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                                    {business.description || "Welcome to our business! We are dedicated to providing the best tourism experiences in Sri Lanka."}
                                </p>

                                <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                                    <div className="flex items-start gap-4">
                                        <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                                            <MapPin className="h-5 w-5 text-blue-600" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Address</p>
                                            <p className="text-sm font-medium truncate">{business.address}, {business.city}</p>
                                        </div>
                                    </div>

                                    {business.phone && (
                                        <div className="flex items-start gap-4">
                                            <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center shrink-0">
                                                <Phone className="h-5 w-5 text-emerald-600" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Call Us</p>
                                                <a href={`tel:${business.phone}`} className="text-sm font-medium hover:text-blue-600 transition-colors uppercase truncate block">{business.phone}</a>
                                            </div>
                                        </div>
                                    )}

                                    {business.email && (
                                        <div className="flex items-start gap-4">
                                            <div className="h-10 w-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center shrink-0">
                                                <Mail className="h-5 w-5 text-orange-600" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Email</p>
                                                <a href={`mailto:${business.email}`} className="text-sm font-medium hover:text-blue-600 transition-colors truncate block">{business.email}</a>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-4">
                                    <Button
                                        className="w-full h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-base font-bold shadow-xl shadow-blue-500/20"
                                        onClick={() => {
                                            if (business?.owner_id) {
                                                openChat(business.owner_id, null, business.name, business.logo_url);
                                            }
                                        }}
                                    >
                                        Message Now
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Why Choose Us */}
                        <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-6">
                            <h3 className="text-lg font-bold mb-4">Why Choose Us?</h3>
                            <div className="space-y-3">
                                {[
                                    "Verified Partner",
                                    "Best Price Guaranteed",
                                    "24/7 Support",
                                ].map((feature, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="h-5 w-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                                            <Star className="h-3 w-3 fill-white text-white" />
                                        </div>
                                        <span className="text-sm font-medium text-white/90">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        {/* Footer Links */}
                        <div className="px-6 text-center text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                            <div className="flex items-center justify-center gap-4 mb-2">
                                <Link href="/terms" className="hover:text-blue-600 transition-colors">Terms</Link>
                                <Link href="/privacy" className="hover:text-blue-600 transition-colors">Privacy</Link>
                                <Link href="/help" className="hover:text-blue-600 transition-colors">Help</Link>
                            </div>
                            <p>© 2025 TourismHub - Powered by Antigravity</p>
                        </div>
                    </aside>

                </div>
            </main>

            {/* Scroll to top fab (optional) */}
            <footer className="mt-20 py-10 border-t border-gray-200 dark:border-gray-800 text-center">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex flex-col items-center gap-4">
                        <div className="flex items-center gap-2 opacity-50 grayscale hover:grayscale-0 transition-all">
                            <MapPin className="h-6 w-6 text-blue-600" />
                            <span className="font-bold text-lg">TourismHub</span>
                        </div>
                        <p className="text-sm text-gray-500 max-w-md">
                            TourismHub is your trusted partner for exploring the beauty of Sri Lanka.
                            Discover, book, and enjoy unforgettable experiences.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
