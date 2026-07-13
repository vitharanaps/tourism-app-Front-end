"use client";
import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Clock } from "lucide-react"; // Add this import
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DayPicker, DateRange } from "react-day-picker";
import "react-day-picker/dist/style.css";
import {
  Star,
  MapPin,
  Heart,
  Share2,
  Wifi,
  ParkingCircle,
  Loader2,
  MessageCircle,
  CheckCircle2,
  Info,
  ShieldCheck,
  Zap,
  Phone,
  Mail,
  Eye,
  ShoppingBag,
  Send,
  Shield,
  BadgeCheck,
  Gem,
  AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useSocket } from "@/contexts/SocketContext";
import { formatPrice } from "@/lib/utils";
import PageHeader from "@/components/common/PageHeader";
import { BusinessBadge } from "@/components/common/BusinessBadge";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { addViewedItem } from "@/lib/viewedStorage";
import { Listing } from "@/types";
import Image from "next/image";

const amenityIcons: { [key: string]: React.ReactNode } = {
  WiFi: <Wifi className="h-5 w-5" />,
  parkingCircle: <ParkingCircle className="h-5 w-5" />,
  Pool: <div className="text-lg">🏊</div>,
  AC: <div className="text-lg">❄️</div>,
  "Pet Friendly": <div className="text-lg">🐾</div>,
  Gym: <div className="text-lg">🏋️</div>,
};


export default function ListingDetailPage() {
  const { listingId } = useParams();
  const router = useRouter();

  // date from today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // ✅ ALL HOOKS AT TOP - FIXED!
  const { openChat } = useSocket();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [dateRange, setDateRange] = useState<any>();
  const [relatedListings, setRelatedListings] = useState<Listing[]>([]);
  const [loadingRelated, setLoadingRelated] = useState(false);

  useEffect(() => {
    if (listing?.type) {
      fetchRelated();
    }
  }, [listing?.type]);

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
    rating: parseFloat(data.avg_rating) || data.rating || 0,
    reviewCount: parseInt(data.review_count) || data.review_count || 0,
    attributes: {},
    availability: true,
    createdAt: new Date(data.created_at),
    updatedAt: new Date(data.updated_at || data.created_at),
    today_views: data.today_views || 0,
    viewsCount: parseInt(data.views_count) || 0,
    bookingCount: parseInt(data.booking_count) || 0,
    has_booking_flow: data.has_booking_flow !== null ? data.has_booking_flow : true,
    date_type: data.date_type || 'range',
    business_name: data.business_name,
    business_description: data.business_description,
    business_city: data.business_city,
    business_phone: data.business_phone,
    price_unit: data.price_unit,
    allows_reviews_without_booking: data.allows_reviews_without_booking || false,
    business_is_blocked: data.business_is_blocked || false,
    business_badge: data.business_badge
  });

  const fetchRelated = async () => {
    try {
      setLoadingRelated(true);
      const res = await api.getListings({ category: listing?.type || '' });
      const rawListings = res as any[];
      const filtered = rawListings
        .filter(l => l.id.toString() !== listingId)
        .map(l => mapListingData(l));
      setRelatedListings(filtered.slice(0, 4));
    } catch (error) {
      console.error("Error fetching related listings:", error);
    } finally {
      setLoadingRelated(false);
    }
  };
  const [guests, setGuests] = useState(1);
  const [inWishlist, setInWishlist] = useState(false);
  const [messageToOwner, setMessageToOwner] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);
  const [listingReviews, setListingReviews] = useState<any[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [eligibleBookings, setEligibleBookings] = useState<any[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState<string>("");
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewSortBy, setReviewSortBy] = useState("newest");
  const [totalReviewsCount, setTotalReviewsCount] = useState(0);
  const [loadingMoreReviews, setLoadingMoreReviews] = useState(false);
  const { user } = useAuth();
  const handleChatWithVendor = async () => {
    if (!listing) return;
    openChat(listing.vendorId, listing.id, listing.vendor?.businessName || "Property Owner");
  };

  useEffect(() => {
    async function fetchListing() {
      if (!listingId) return;
      try {
        const data = await api.getListing(listingId as string);
        setListing(mapListingData(data));
        addViewedItem({
          id: data.id,
          type: "listing",
          title: data.title,
          image: Array.isArray(data.images) ? data.images[0] : data.images,
          price: data.price,
          currency: data.currency,
          city: data.city || data.address,
        });
        fetchReviews();
      } catch (err: any) {
        console.error("Failed to fetch listing", err);
        const errorMessage = err?.message || "Failed to load listing";
        console.error("Error details:", {
          message: errorMessage,
          status: err?.status,
          listingId: listingId
        });
        if (errorMessage.includes("404") || errorMessage.includes("not found") || err?.status === 404) {
          toast.error("Listing not found");
          // Don't redirect immediately, let the component show the "not found" UI
          setListing(null);
        } else {
          toast.error(errorMessage);
        }
      } finally {
        setLoading(false);
      }
    }

    async function fetchEligibleBookings() {
      if (!user || !listingId) return;
      try {
        const bookings = await api.getEligibleBookings(listingId as string);
        setEligibleBookings(bookings);
        if (bookings.length > 0) {
          setSelectedBookingId(bookings[0].id.toString());
        }
      } catch (err) {
        console.error("Failed to fetch eligible bookings", err);
      }
    }

    fetchListing();
    if (user) fetchEligibleBookings();
  }, [listingId, user]);

  const fetchReviews = async (page: number = 1, sortBy: string = "newest", append: boolean = false) => {
    if (!listingId) return;
    if (append) setLoadingMoreReviews(true);
    try {
      const data = await api.getListingReviews(listingId as string, page, 5, sortBy);
      if (append) {
        setListingReviews(prev => [...prev, ...data.reviews]);
      } else {
        setListingReviews(data.reviews);
      }
      setTotalReviewsCount(data.totalCount);
      setReviewPage(page);
    } catch (err) {
      console.error("Failed to fetch reviews", err);
    } finally {
      if (append) setLoadingMoreReviews(false);
    }
  };

  useEffect(() => {
    if (listingId) {
      fetchReviews(1, reviewSortBy, false);
    }
  }, [listingId, reviewSortBy]);

  // Move these UP before handleRequestOffer
  const nights = dateRange?.from && dateRange?.to
    ? Math.ceil((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const totalPrice = nights > 0 ? (listing?.price || 0) * nights : 0;

  // NOW handleRequestOffer works perfectly




  const handleBookNow = async () => {
    if (!listing) return;
    if (!user) { router.push(`/sign-in?redirect=/singleProduct/${listingId}`); return; }

    // Validation
    if (listing.date_type === 'range' && (!dateRange?.from || !dateRange?.to)) {
      toast.error("Please select check-in and check-out dates");
      return;
    }
    if (listing.date_type === 'single' && !dateRange) {
      toast.error("Please select a date");
      return;
    }

    // Open confirmation modal instead of booking directly
    setShowConfirmModal(true);
  };

  const handleConfirmBooking = async () => {
    if (!listing) return;
    setBookingLoading(true);
    try {
      let startDate: string, endDate: string, nightsCount = 1;

      if (listing.date_type === 'range' && dateRange?.from && dateRange?.to) {
        startDate = dateRange.from.toISOString().split("T")[0];
        endDate = dateRange.to.toISOString().split("T")[0];
        nightsCount = Math.ceil((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24));
      } else if (listing.date_type === 'single' && dateRange) {
        startDate = dateRange.toISOString().split("T")[0];
        endDate = startDate;
      } else {
        startDate = new Date().toISOString().split("T")[0];
        endDate = startDate;
      }

      const computedTotal = listing.date_type === 'range'
        ? (listing.price * nightsCount)
        : listing.price;

      const booking = await api.createBooking({
        listingId: listing.id,
        startDate,
        endDate,
        guests,
        nights: nightsCount,
        totalPrice: computedTotal,
        currency: listing.currency || 'USD',
        paymentMethod,
        specialRequests: messageToOwner || undefined,
      });

      setConfirmedBookingId(booking?.id?.toString() || null);
      setShowConfirmModal(false);
      toast.success("🎉 Booking confirmed! Check your dashboard for details.");
      setMessageToOwner("");
      setDateRange(undefined);
    } catch (err: any) {
      console.error("Booking error:", err);
      toast.error(err.message || "Failed to create booking. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!listing) return;
    if (!reviewComment.trim()) {
      toast.error("Please enter a comment");
      return;
    }
    setSubmittingReview(true);
    try {
      // Only require booking if category doesn't allow reviews without booking
      if (!listing?.allows_reviews_without_booking && !selectedBookingId) {
        toast.error("Please select a booking to review");
        return;
      }
      const reviewData: any = {
        listingId: listing.id,
        rating: reviewRating,
        comment: reviewComment,
      };

      if (!listing?.allows_reviews_without_booking && selectedBookingId) {
        reviewData.bookingId = selectedBookingId;
      }

      await api.addReview(reviewData);
      toast.success("Review posted successfully!");
      setReviewComment("");
      setReviewRating(5);
      // Refresh reviews and eligibility
      fetchReviews(1, reviewSortBy, false);
      if (!listing?.allows_reviews_without_booking) {
        const eligible = await api.getEligibleBookings(listing.id);
        setEligibleBookings(eligible);
        if (eligible.length > 0) {
          setSelectedBookingId(eligible[0].id.toString());
        } else {
          setSelectedBookingId("");
        }
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to post review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const toggleWishlist = async () => {
    if (!listing) return;
    try {
      await api.toggleWishlist(listing.id, inWishlist ? "remove" : "add");
      setInWishlist(!inWishlist);
      toast.success(inWishlist ? "Removed from wishlist" : "Added to wishlist");
    } catch (err) {
      console.error("Wishlist error", err);
    }
  };



  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin h-10 w-10 text-primary" />
          <p className="text-muted-foreground font-black uppercase tracking-widest text-xs animate-pulse">Loading Premium Listing...</p>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8 rounded-3xl bg-card border border-muted shadow-xl">
          <div className="text-2xl font-black mb-4 text-foreground tracking-tight">Listing not found</div>
          <p className="text-muted-foreground mb-8 font-medium">The listing you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => router.back()} className="rounded-2xl h-12 px-8 font-bold">Go Back</Button>
        </div>
      </div>
    );
  }

  console.log("listing", listing);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-background min-h-screen"
    >
      {/* Blocked Business Warning */}
      {listing.business_is_blocked && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-2xl p-6 mb-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-red-900 dark:text-red-100 mb-2">Business Currently Blocked</h3>
                <p className="text-sm text-red-700 dark:text-red-300">
                  This business has been temporarily blocked by the administrator. You can view the listing, but new bookings are not available at this time.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image Gallery */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 pb-12">
        <PageHeader title={listing.title} subtitle={listing.location.city} />

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-4 grid-rows-2 gap-3 h-[500px] mt-4 rounded-3xl overflow-hidden shadow-2xl relative group"
        >
          {/* Main Image */}
          <div className="col-span-2 row-span-2 relative bg-muted rounded-l-3xl overflow-hidden cursor-zoom-in">
            {listing.images[0] && (
              <Image
                src={listing.images[0]}
                alt={listing.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 1024px) 66vw, 50vw"
                priority
              />
            )}
            <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-500" />
          </div>

          {/* Thumbnails */}
          <div className="col-span-2 grid grid-cols-2 grid-rows-2 gap-3">
            {listing.images.slice(1, 5).map((img, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 0.98 }}
                className={`relative overflow-hidden bg-muted shadow-md h-full ${index === 1 ? 'rounded-tr-3xl' : ''} ${index === 3 ? 'rounded-br-3xl' : ''}`}
              >
                <Image
                  src={img}
                  alt={`${listing.title} ${index + 2}`}
                  fill
                  className="object-cover hover:scale-110 transition-transform duration-500"
                  sizes="(max-width: 1024px) 33vw, 25vw"
                />
              </motion.div>
            ))}

            {/* Empty slots */}
            {Array.from({
              length: Math.max(0, 4 - (listing.images.length - 1)),
            }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="bg-muted animate-pulse h-full"
              />
            ))}
          </div>

          <Button
            variant="secondary"
            className="absolute bottom-6 right-6 gap-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md hover:bg-white dark:hover:bg-gray-800 text-black dark:text-white font-bold shadow-lg"
          >
            <Share2 className="h-4 w-4" />
            Show all photos
          </Button>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-3 lg:gap-12">
          {/* Main Content */}
          <main className="lg:col-span-2 space-y-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 px-4 py-1.5 text-sm font-semibold rounded-full">
                      {listing.type}
                    </Badge>
                    <div className="flex items-center gap-1 text-yellow-500 bg-yellow-50 px-3 py-1 rounded-full text-xs font-bold border border-yellow-100 dark:bg-yellow-900/20 dark:border-yellow-900/30">
                      <Star className={`h-3.5 w-3.5 ${listing?.rating > 0 ? 'fill-current' : ''}`} />
                      {listing?.rating > 0 && typeof listing.rating === 'number' ? `${listing.rating.toFixed(1)} (${listing.reviewCount} reviews)` : Number(listing?.rating || 0) > 0 ? `${Number(listing.rating).toFixed(1)} (${listing.reviewCount} reviews)` : 'New'}
                    </div>
                  </div>

                  <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground leading-tight">
                    {listing.title}
                  </h1>

                  {/* Business Showcase */}
                  {listing.business_name && (
                    <div className="flex items-center gap-4 p-4 bg-primary/5 dark:bg-primary/10 rounded-2xl border border-primary/10 w-fit">
                      <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-black text-xl shadow-lg ring-4 ring-primary/10">
                        {listing.business_name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-foreground text-lg leading-none">{listing.business_name}</p>
                          <BusinessBadge badgeType={listing.business_badge} />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 font-medium">Professional Host · Registered Business</p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-muted-foreground pt-2">
                    <div className="flex items-center bg-muted/50 dark:bg-gray-800/50 px-3 py-1.5 rounded-xl text-sm font-medium">
                      <MapPin className="h-4 w-4 mr-2 text-primary" />
                      {listing.location.city}, {listing.location.country}
                    </div>
                    <div className="flex items-center bg-emerald-50 dark:bg-emerald-900/10 text-emerald-700 dark:text-emerald-400 px-3 py-1.5 rounded-xl text-sm font-medium border border-emerald-100 dark:border-emerald-900/20">
                      <Zap className="h-4 w-4 mr-2" />
                      Instant Response
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={toggleWishlist}
                    className={`rounded-full h-12 w-12 transition-all shadow-sm ${inWishlist ? "bg-red-50 border-red-200 text-red-500" : "hover:bg-muted"}`}
                  >
                    <Heart
                      className={`h-5 w-5 ${inWishlist ? "fill-current" : ""}`}
                    />
                  </Button>
                  <Button variant="outline" size="icon" className="rounded-full h-12 w-12 shadow-sm">
                    <Share2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-3 gap-4 p-6 bg-muted/30 dark:bg-gray-800/30 rounded-3xl border border-muted dark:border-gray-800"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-sm">
                  <Eye className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-bold">{listing.viewsCount}</p>
                  <p className="text-xs text-muted-foreground">Total Views</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-sm">
                  <ShoppingBag className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xl font-bold">{listing.bookingCount}</p>
                  <p className="text-xs text-muted-foreground">Total Bookings</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-sm">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-bold">100%</p>
                  <p className="text-xs text-muted-foreground">Verified</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-8 pt-6"
            >
              <div className="flex items-center gap-4">
                <div className="h-1 flex-1 bg-gradient-to-r from-primary to-transparent rounded-full opacity-30" />
                <h2 className="text-3xl font-black tracking-tight whitespace-nowrap">About {listing.type}</h2>
              </div>
              <div className="prose prose-stone lg:prose-xl dark:prose-invert max-w-none">
                <p className="text-muted-foreground leading-relaxed font-medium whitespace-pre-line">
                  {listing.description}
                </p>
              </div>

              {/* Amenities moved up to be part of the main info */}
              <section className="space-y-8 pt-6">
                <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                  <div className="h-2 w-2 bg-primary rounded-full" />
                  Luxury Amenities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {listing.amenities.map((amenity, idx) => (
                    <div key={amenity} className="flex items-center gap-4 p-4 rounded-2xl bg-muted/20 dark:bg-gray-800/20 border border-muted/50 dark:border-gray-800 group hover:bg-white dark:hover:bg-gray-800 hover:shadow-xl transition-all duration-300">
                      <div className="p-3 bg-white dark:bg-gray-700 rounded-xl text-primary shadow-sm transition-transform group-hover:scale-110">
                        {amenityIcons[amenity as keyof typeof amenityIcons] || <Wifi className="h-5 w-5" />}
                      </div>
                      <span className="font-bold text-base">{amenity}</span>
                    </div>
                  ))}
                </div>
              </section>
            </motion.div>
          </main>

          {/* Premium Sidebar */}
          <aside className="lg:col-span-1 mt-12 lg:mt-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="sticky top-24"
            >
              {/* ✅ SUCCESS STATE */}
              {confirmedBookingId ? (
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border-2 border-emerald-200 dark:border-emerald-800 rounded-[2.5rem] p-8 text-center space-y-4">
                  <div className="h-16 w-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/30">
                    <CheckCircle2 className="h-9 w-9 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-emerald-800 dark:text-emerald-200 mb-1">Booking Confirmed!</h3>
                    <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">Booking Reference</p>
                    <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">#{confirmedBookingId}</p>
                  </div>
                  <p className="text-sm text-emerald-700 dark:text-emerald-300">The vendor has been notified. Track your booking in your dashboard.</p>
                  <div className="flex flex-col gap-2 pt-2">
                    <Button className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold" onClick={() => router.push('/userBooking')}>
                      View My Bookings
                    </Button>
                    <Button variant="outline" className="w-full rounded-2xl border-emerald-300 text-emerald-700" onClick={() => setConfirmedBookingId(null)}>
                      Book Again
                    </Button>
                  </div>
                </div>
              ) : (
              <Card className="overflow-hidden border-0 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] rounded-[3rem] bg-white/80 dark:bg-gray-900/80 backdrop-blur-3xl ring-1 ring-black/[0.03] dark:ring-white/[0.03]">
                <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-primary via-primary/50 to-primary" />
                <CardHeader className="p-8 pb-4">
                  <div className="flex justify-between items-baseline mb-1">
                    <CardTitle className="text-4xl font-black flex items-baseline gap-1 tracking-tighter">
                      {formatPrice(listing.price)}
                      {listing.price_unit !== 'fixed' && (
                        <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest ml-1 opacity-60">
                          / {listing.price_unit === 'two_portion' ? 'two portions' : (listing.price_unit || 'night')}
                        </span>
                      )}
                    </CardTitle>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-black text-primary uppercase tracking-widest bg-primary/5 w-fit px-3 py-1 rounded-full">
                    <Zap className="h-3 w-3 fill-current" />
                    Instant Booking
                  </div>
                </CardHeader>

                <CardContent className="p-6 pt-2 space-y-5">
                  {listing.has_booking_flow ? (
                    <>
                      {/* Not logged in prompt */}
                      {!user && (
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl text-center space-y-3">
                          <p className="text-sm font-bold text-blue-800 dark:text-blue-200">Sign in to book this listing</p>
                          <Button className="w-full rounded-xl" onClick={() => router.push(`/sign-in?redirect=/singleProduct/${listingId}`)}>
                            Sign In to Book
                          </Button>
                        </div>
                      )}

                      {/* Date picker */}
                      {listing.date_type !== 'none' && (
                        <div className="space-y-2">
                          <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                            📅 {listing.date_type === 'single' ? 'Select Date' : 'Select Dates'}
                          </Label>
                          <div className="border-2 border-dashed border-muted rounded-2xl p-3 bg-card/50">
                            {listing.date_type === 'single' ? (
                              <DayPicker mode="single" selected={dateRange} onSelect={setDateRange} numberOfMonths={1} disabled={{ before: today }} className="w-full" />
                            ) : (
                              <DayPicker mode="range" selected={dateRange} onSelect={setDateRange} numberOfMonths={1} disabled={{ before: today }} className="w-full" />
                            )}
                          </div>
                        </div>
                      )}

                      {/* Guest stepper */}
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">👥 Guests</Label>
                        <div className="flex items-center gap-3 bg-muted/30 dark:bg-gray-800/50 rounded-2xl p-2">
                          <button className="h-10 w-10 rounded-xl bg-white dark:bg-gray-700 shadow-sm flex items-center justify-center text-xl font-black hover:scale-110 active:scale-90 transition-all disabled:opacity-40" onClick={() => setGuests(g => Math.max(1, g - 1))} disabled={guests <= 1}>−</button>
                          <span className="flex-1 text-center text-2xl font-black">{guests}</span>
                          <button className="h-10 w-10 rounded-xl bg-white dark:bg-gray-700 shadow-sm flex items-center justify-center text-xl font-black hover:scale-110 active:scale-90 transition-all disabled:opacity-40" onClick={() => setGuests(g => Math.min(20, g + 1))} disabled={guests >= 20}>+</button>
                        </div>
                      </div>

                      {/* Payment method */}
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">💳 Payment Method</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <button onClick={() => setPaymentMethod('cash')} className={`p-3 rounded-2xl border-2 text-sm font-bold transition-all ${paymentMethod === 'cash' ? 'border-primary bg-primary/5 text-primary' : 'border-muted bg-muted/20 text-muted-foreground hover:border-primary/40'}`}>
                            💵 Cash at Property
                          </button>
                          <button onClick={() => setPaymentMethod('card')} className={`p-3 rounded-2xl border-2 text-sm font-bold transition-all relative ${paymentMethod === 'card' ? 'border-primary bg-primary/5 text-primary' : 'border-muted bg-muted/20 text-muted-foreground hover:border-primary/40'}`}>
                            💳 Card
                            <span className="absolute -top-2 -right-1 text-[9px] bg-amber-400 text-amber-900 font-black px-1.5 py-0.5 rounded-full">Soon</span>
                          </button>
                        </div>
                      </div>

                      {/* Optional message */}
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">💬 Message <span className="font-normal normal-case">(optional)</span></Label>
                        <textarea value={messageToOwner} onChange={(e) => setMessageToOwner(e.target.value)} placeholder="Any special requests?" className="w-full p-3 h-20 resize-none rounded-xl border-2 border-muted dark:bg-gray-800 dark:border-gray-700 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm" maxLength={300} />
                      </div>

                      {/* Live price breakdown */}
                      <AnimatePresence>
                        {(listing.date_type === 'range' ? nights > 0 : (!!dateRange || listing.date_type === 'none')) && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="p-4 bg-primary/5 dark:bg-primary/10 rounded-2xl border border-primary/15 space-y-2.5 overflow-hidden">
                            <p className="text-xs font-black uppercase tracking-widest text-primary">Price Breakdown</p>
                            {listing.date_type === 'range' && nights > 0 && (
                              <div className="flex justify-between text-sm text-muted-foreground">
                                <span>{formatPrice(listing.price)} × {nights} {listing.price_unit || 'night'}{nights > 1 ? 's' : ''}</span>
                                <span className="font-semibold text-foreground">{formatPrice(listing.price * nights)}</span>
                              </div>
                            )}
                            {listing.date_type !== 'range' && (
                              <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Rate</span>
                                <span className="font-semibold text-foreground">{formatPrice(listing.price)}</span>
                              </div>
                            )}
                            <div className="flex justify-between text-sm text-muted-foreground">
                              <span>Guests</span>
                              <span className="font-semibold text-foreground">{guests}</span>
                            </div>
                            <div className="flex justify-between text-sm text-muted-foreground">
                              <span>Payment</span>
                              <span className="font-semibold text-foreground capitalize">{paymentMethod === 'cash' ? 'Cash at Property' : 'Card'}</span>
                            </div>
                            <div className="pt-2 border-t border-primary/15 flex justify-between items-center">
                              <span className="font-black text-base">Total</span>
                              <span className="text-2xl font-black text-primary">
                                {listing.date_type === 'range' ? formatPrice(listing.price * nights) : formatPrice(listing.price)}
                              </span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Book Now Button */}
                      <Button
                        size="lg"
                        className="w-full h-14 rounded-2xl text-base font-black shadow-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:shadow-blue-500/30 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                        onClick={handleBookNow}
                        disabled={
                          bookingLoading ||
                          (listing.date_type === 'range' && (!dateRange?.from || !dateRange?.to)) ||
                          (listing.date_type === 'single' && !dateRange)
                        }
                      >
                        {bookingLoading ? (
                          <><Loader2 className="animate-spin mr-2 h-5 w-5" />Processing...</>
                        ) : (
                          <>Book Now — {listing.date_type === 'range' && nights > 0 ? formatPrice(listing.price * nights) : formatPrice(listing.price)}</>
                        )}
                      </Button>
                    </>
                  ) : (
                    <div className="p-6 bg-blue-50/50 dark:bg-blue-900/10 rounded-[2rem] border border-blue-100 flex flex-col items-center text-center gap-4">
                      <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                        <Info className="h-7 w-7" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-black text-blue-900 dark:text-blue-100 text-lg">Inquiry Only</p>
                        <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">Chat with the vendor to arrange your visit.</p>
                      </div>
                    </div>
                  )}

                  <Button variant="outline" size="lg" className="w-full h-12 rounded-2xl border-2 flex items-center justify-center gap-2 hover:bg-primary/5 transition-all" onClick={handleChatWithVendor}>
                    <MessageCircle className="h-4 w-4 text-primary" />
                    <span className="font-bold">Chat with Vendor</span>
                  </Button>
                  <p className="text-center text-[10px] uppercase tracking-widest text-muted-foreground font-bold pt-2 flex items-center justify-center gap-2">
                    <ShieldCheck className="h-3 w-3 text-emerald-500" />
                    Verified · Secure · Instant Booking
                  </p>
                </CardContent>
              </Card>
              )}
            </motion.div>
          </aside>
        </div>

        {/* ✅ BOOKING CONFIRMATION MODAL — outside grid, full-screen */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowConfirmModal(false)} />
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="relative bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl w-full max-w-md p-8 z-10"
            >
              <div className="text-center mb-6">
                <div className="h-14 w-14 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
                  <CheckCircle2 className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-2xl font-black text-gray-900 dark:text-white">Confirm Your Booking</h3>
                <p className="text-muted-foreground text-sm mt-1">Review your details before confirming</p>
              </div>
              <div className="space-y-3 mb-6 bg-gray-50 dark:bg-gray-800 rounded-2xl p-5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-medium">Listing</span>
                  <span className="font-bold text-right max-w-[60%] truncate">{listing?.title}</span>
                </div>
                {listing?.date_type !== 'none' && dateRange && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground font-medium">Date{listing?.date_type === 'range' ? 's' : ''}</span>
                    <span className="font-bold text-right">
                      {listing?.date_type === 'range'
                        ? `${(dateRange as any).from?.toLocaleDateString()} → ${(dateRange as any).to?.toLocaleDateString()}`
                        : (dateRange as any).toLocaleDateString()}
                    </span>
                  </div>
                )}
                {listing?.date_type === 'range' && nights > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground font-medium">Duration</span>
                    <span className="font-bold">{nights} {nights > 1 ? 'nights' : 'night'}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-medium">Guests</span>
                  <span className="font-bold">{guests}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-medium">Payment</span>
                  <span className="font-bold">{paymentMethod === 'cash' ? '💵 Cash at Property' : '💳 Card'}</span>
                </div>
                <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                  <span className="font-black text-base">Total</span>
                  <span className="text-2xl font-black text-blue-600">
                    {listing ? (listing.date_type === 'range' && nights > 0 ? formatPrice(listing.price * nights) : formatPrice(listing.price)) : ''}
                  </span>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 rounded-2xl" onClick={() => setShowConfirmModal(false)}>Cancel</Button>
                <Button
                  className="flex-1 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black shadow-lg"
                  onClick={handleConfirmBooking}
                  disabled={bookingLoading}
                >
                  {bookingLoading ? <><Loader2 className="animate-spin mr-2 h-4 w-4" />Booking...</> : 'Confirm Booking'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Reorganized Bottom Content */}
        <div className="mt-24 space-y-24">

          {/* Detailed Info (About Hotel) */}
          <div className="grid lg:grid-cols-3 gap-16 pt-24 border-t border-muted/50">
            <div className="lg:col-span-2 space-y-16">

              {listing.business_description && (
                <div className="space-y-8 p-12 rounded-[3.5rem] bg-gradient-to-br from-primary/5 to-muted/5 border border-primary/10 overflow-hidden relative">
                  <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
                  <div className="relative space-y-6">
                    <h3 className="text-2xl font-black flex items-center gap-3">
                      <div className="h-8 w-2 bg-primary rounded-full" />
                      About {listing.business_name}
                    </h3>
                    <p className="text-lg text-muted-foreground leading-relaxed">
                      {listing.business_description}
                    </p>
                    <div className="flex flex-wrap gap-4 pt-4">
                      {listing.business_phone && (
                        <div className="px-6 py-3 rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-muted dark:border-gray-700 flex items-center gap-3 font-bold text-primary">
                          <Phone className="h-5 w-5" />
                          {listing.business_phone}
                        </div>
                      )}
                      {listing.business_email && (
                        <div className="px-6 py-3 rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-muted dark:border-gray-700 flex items-center gap-3 font-bold text-primary">
                          <Mail className="h-5 w-5" />
                          {listing.business_email}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Safety & Trust Section relocated again for better visual flow */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="space-y-6"
              >
                <Card className="rounded-[2.5rem] border-none bg-gradient-to-br from-emerald-600/10 to-teal-600/5 overflow-hidden ring-1 ring-emerald-600/10 shadow-sm">
                  <CardHeader className="p-8 pb-4">
                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 font-black uppercase tracking-widest text-[10px] w-fit mb-2">Security Standard</Badge>
                    <CardTitle className="text-2xl font-black text-foreground flex items-center gap-3">
                      <Shield className="h-6 w-6 text-emerald-600" />
                      Your Journey, Protected
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-8 pt-0 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="flex gap-4">
                        <div className="h-12 w-12 shrink-0 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shadow-inner">
                          <BadgeCheck className="h-6 w-6" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-base text-foreground">Platform Bookings Only</p>
                          <p className="text-sm text-muted-foreground leading-relaxed font-medium">Book exclusively via our secure portal. Direct payments to vendors bypass our protection.</p>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <div className="h-12 w-12 shrink-0 rounded-2xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-700 dark:text-blue-400 shadow-inner">
                          <Gem className="h-6 w-6" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-base text-foreground">100% Refund Guarantee</p>
                          <p className="text-sm text-muted-foreground leading-relaxed font-medium">We take full responsibility for your money with transactions via our chats.</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6 bg-white/40 dark:bg-gray-800/40 p-6 rounded-3xl border border-emerald-600/5 dark:border-emerald-600/10">
                      <div className="flex gap-4">
                        <div className="h-12 w-12 shrink-0 rounded-2xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-700 dark:text-amber-400 shadow-inner">
                          <Heart className="h-6 w-6 fill-amber-700 dark:fill-amber-400" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-base text-foreground">A Beautiful Journey Awaits</p>
                          <p className="text-sm text-muted-foreground leading-relaxed font-medium">Thank you for selecting us! We wish you a safe and unforgettable trip.</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Side features in bottom layout */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-8">
                <Card className="rounded-[2.5rem] border-none bg-emerald-600 text-white p-10 shadow-2xl overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Shield className="h-32 w-32" />
                  </div>
                  <div className="relative space-y-6">
                    <Badge className="bg-white/20 text-white border-white/30 font-black uppercase tracking-widest text-[10px]">Security Hero</Badge>
                    <h3 className="text-2xl font-black mt-2 leading-tight">Your Peace of Mind is Our Priority</h3>
                    <p className="text-emerald-50/80 font-medium leading-relaxed">
                      Every booking is protected by our $1M guarantee when made within the platform.
                    </p>
                  </div>
                </Card>

                <div className="p-8 rounded-[2.5rem] bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 text-center space-y-4">
                  <div className="h-16 w-16 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <Star className="h-8 w-8 text-amber-500 fill-amber-500" />
                  </div>
                  <p className="font-black text-amber-900 dark:text-amber-100">Highly Rated</p>
                  <p className="text-sm text-amber-700 dark:text-amber-300 font-bold leading-relaxed">
                    This business has a consistent track record of 5-star service.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Related Products Section */}
          {relatedListings.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-12"
            >
              <div className="flex justify-between items-end">
                <div className="space-y-4">
                  <h2 className="text-4xl font-black tracking-tighter">Related {listing.type}s</h2>
                  <p className="text-muted-foreground font-medium">Explore other amazing options nearby</p>
                </div>
                <Button variant="outline" className="rounded-2xl h-12 px-6 font-bold" onClick={() => router.push('/explore')}>
                  View All
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {relatedListings.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    whileHover={{ y: -10 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="group cursor-pointer"
                    onClick={() => router.push(`/singleProduct/${item.id}`)}
                  >
                    <div className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden mb-4 shadow-lg group-hover:shadow-2xl transition-all duration-500">
                      <Image
                        src={item.images[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945'}
                        alt={item.title}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-700"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                        <p className="text-white font-black text-lg line-clamp-1">{item.title}</p>
                        <p className="text-white/80 text-sm font-bold flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {item.location.city}
                        </p>
                      </div>
                      <div className="absolute top-4 right-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-black shadow-sm dark:text-white">
                        {formatPrice(item.price)}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}
        </div>

        {/* Reviews Section */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-24 pb-24 border-t border-muted/50 pt-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div className="space-y-12">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                  <h2 className="text-4xl font-bold tracking-tight flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Star className={`h-4 w-4 ${listing.rating > 0 ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
                      <span className="font-bold">{Number(listing.rating) > 0 ? Number(listing.rating).toFixed(1) : 'New'}</span>
                    </div>
                    <div className="h-4 w-[1px] bg-muted-foreground/30" />
                    {totalReviewsCount} reviews
                  </h2>
                  <p className="text-muted-foreground">Insights from travelers like you</p>
                </div>

                <div className="w-full md:w-64">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Sort reviews by</Label>
                  <Select value={reviewSortBy} onValueChange={setReviewSortBy}>
                    <SelectTrigger className="h-12 rounded-xl bg-white dark:bg-gray-800 border-2 dark:border-gray-700 text-foreground">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent className="dark:bg-gray-800 dark:border-gray-700">
                      <SelectItem value="newest">Newest First</SelectItem>
                      <SelectItem value="highest_rating">Highest Rating</SelectItem>
                      <SelectItem value="lowest_rating">Lowest Rating</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-12">
                {listingReviews.length > 0 ? (
                  <>
                    <div className="space-y-12">
                      {listingReviews.map((review, idx) => (
                        <motion.div
                          key={review.id}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          viewport={{ once: true }}
                          className="space-y-4"
                        >
                          <div className="flex items-center gap-4">
                            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center font-bold text-primary text-xl shadow-inner">
                              {review.user_name?.[0] || "U"}
                            </div>
                            <div>
                              <p className="font-extrabold text-lg">{review.user_name || "Verified Guest"}</p>
                              <p className="text-sm text-muted-foreground font-medium">
                                Rating: {review.rating}/5 · {new Date(review.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted/30"}`}
                              />
                            ))}
                          </div>
                          <p className="text-muted-foreground leading-relaxed text-lg italic">
                            "{review.comment}"
                          </p>
                        </motion.div>
                      ))}
                    </div>

                    {listingReviews.length < totalReviewsCount && (
                      <div className="flex justify-center pt-8">
                        <Button
                          variant="outline"
                          size="lg"
                          onClick={() => fetchReviews(reviewPage + 1, reviewSortBy, true)}
                          disabled={loadingMoreReviews}
                          className="h-14 px-10 rounded-2xl font-bold border-2 hover:bg-primary/5 transition-all"
                        >
                          {loadingMoreReviews ? (
                            <Loader2 className="h-5 w-5 animate-spin mr-2" />
                          ) : (
                            "Show more reviews"
                          )}
                        </Button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-20 bg-muted/20 rounded-[3rem] border-2 border-dashed border-muted/50">
                    <p className="text-muted-foreground text-lg font-medium">Be the first to share an experience</p>
                  </div>
                )}
              </div>
            </div>

            {user ? (
              <motion.div
                layout
                className="bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl border border-muted dark:border-gray-800 rounded-[3rem] p-10 shadow-xl h-fit sticky top-24"
              >
                <h3 className="text-2xl font-extrabold mb-8 tracking-tight">Share Your Experience</h3>

                {(eligibleBookings.length > 0 || listing?.allows_reviews_without_booking) ? (
                  <div className="space-y-8">
                    {!listing?.allows_reviews_without_booking && eligibleBookings.length > 0 && (
                      <div className="space-y-3">
                        <Label className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Select verified booking</Label>
                        <Select value={selectedBookingId} onValueChange={setSelectedBookingId}>
                          <SelectTrigger className="w-full h-14 rounded-2xl border-2 border-muted dark:border-gray-700 focus:border-primary bg-white/50 dark:bg-gray-800/50 font-medium">
                            <SelectValue placeholder="Choose a booking" />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl shadow-2xl border-muted">
                            {eligibleBookings.map((booking) => (
                              <SelectItem key={booking.id} value={booking.id.toString()} className="rounded-xl my-1">
                                {new Date(booking.start_date).toLocaleDateString()} to {new Date(booking.end_date).toLocaleDateString()}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    {listing?.allows_reviews_without_booking && (
                      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-4 mb-4">
                        <p className="text-sm text-blue-900 dark:text-blue-100">
                          <strong>Note:</strong> This category allows reviews without booking. Share your experience based on your visit!
                        </p>
                      </div>
                    )}

                    <div className="space-y-3">
                      <Label className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Your overall rating</Label>
                      <div className="flex gap-3">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <motion.button
                            key={star}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setReviewRating(star)}
                            className={`h-14 w-14 rounded-2xl flex items-center justify-center transition-all ${reviewRating >= star ? "bg-primary text-white shadow-[0_10px_20px_rgba(0,0,0,0.1)]" : "bg-white dark:bg-gray-800 border-2 border-muted dark:border-gray-700 text-muted-foreground hover:border-primary/30"}`}
                          >
                            <Star className={`h-7 w-7 ${reviewRating >= star ? "fill-current" : ""}`} />
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Write a detailed review</Label>
                      <textarea
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="What made your stay special? (at least 10 characters)"
                        className="w-full p-6 h-40 rounded-[2rem] border-2 border-muted dark:border-gray-700 focus:border-primary focus:ring-4 focus:ring-primary/5 bg-white/50 dark:bg-gray-800/50 transition-all resize-none text-lg"
                      />
                    </div>

                    <Button
                      onClick={handleSubmitReview}
                      disabled={submittingReview || reviewComment.length < 10 || (!listing?.allows_reviews_without_booking && !selectedBookingId)}
                      className="w-full h-16 font-black text-lg rounded-2xl group relative overflow-hidden active:scale-95 transition-all shadow-lg hover:shadow-2xl"
                    >
                      {submittingReview ? (
                        <Loader2 className="animate-spin mr-2 h-6 w-6" />
                      ) : (
                        <>
                          <Send className="mr-2 h-5 w-5 transition-transform group-hover:translate-x-2 group-hover:-translate-y-2" />
                          {listing?.allows_reviews_without_booking ? "Submit Review" : "Submit Verified Review"}
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="bg-primary/5 border-2 border-dashed border-primary/20 rounded-[2.5rem] p-10 text-center">
                    <div className="p-5 bg-white dark:bg-gray-800 w-fit mx-auto rounded-3xl shadow-sm mb-6">
                      <ShieldCheck className="h-10 w-10 text-primary" />
                    </div>
                    <h4 className="font-black text-xl mb-3 tracking-tight">Verified Reviews Only</h4>
                    <p className="text-muted-foreground leading-relaxed">
                      To ensure the highest quality feedback, only guests with completed bookings for this listing can share their experiences.
                    </p>
                    <Button
                      onClick={() => document.getElementById('booking-card')?.scrollIntoView({ behavior: 'smooth' })}
                      variant="link"
                      className="mt-4 font-bold text-primary hover:underline"
                    >
                      Book this property now
                    </Button>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="bg-primary/5 dark:bg-primary/10 border border-primary/10 rounded-[3rem] p-12 text-center h-fit sticky top-24"
              >
                <div className="p-4 bg-white dark:bg-gray-800 w-fit mx-auto rounded-full mb-6 shadow-sm">
                  <Star className="h-10 w-10 text-yellow-400" />
                </div>
                <h3 className="text-2xl font-black mb-4 tracking-tight">Login to Contribute</h3>
                <p className="text-muted-foreground mb-8 text-lg">Join our community of travelers and share your verified feedback on properties.</p>
                <Button onClick={() => router.push("/sign-in")} className="font-black text-lg h-14 px-10 rounded-2xl">
                  Sign in to Review
                </Button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div >
  );
}