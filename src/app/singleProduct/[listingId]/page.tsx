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
  ShoppingBag,
  Send,
  CheckCircle2,
  Info,
  ShieldCheck,
  Zap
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
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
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

import { Eye } from "lucide-react";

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
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [guests, setGuests] = useState(2);
  const [inWishlist, setInWishlist] = useState(false);
  const [messageToOwner, setMessageToOwner] = useState("");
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
        const mappedListing: Listing = {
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
            coordinates: { lat: data.lat, lng: data.lng },
          },
          amenities: data.amenities || [],
          rating: data.rating || 4.5,
          reviewCount: data.review_count || 0,
          attributes: {},
          availability: true,
          createdAt: new Date(data.created_at),
          updatedAt: new Date(data.updated_at || data.created_at),
          today_views: data.today_views || 0,
          order_count: data.order_count || 0,
        };
        setListing(mappedListing);
        fetchReviews();
      } catch (err) {
        console.error("Failed to fetch listing", err);
        toast.error("Failed to load listing");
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




  const handleRequestOffer = async () => {
    if (!listing || !dateRange?.from || !dateRange?.to) {
      toast.error("Please select dates");
      return;
    }

    setBookingLoading(true);
    try {
      const nights = Math.ceil(
        (dateRange.to.getTime() - dateRange.from.getTime()) /
        (1000 * 60 * 60 * 24)
      );

      // Use YOUR api.sendUserRequest (add it to lib/api.ts first)
      await api.sendUserRequest({
        listingId: listing.id,
        startDate: dateRange.from.toISOString().split("T")[0], // YYYY-MM-DD
        endDate: dateRange.to.toISOString().split("T")[0],
        guests,
        nights,
        message: messageToOwner || `Interested in ${listing.title}`,
      });

      toast.success("Request sent! Business owner will respond soon.");
      setMessageToOwner("");
      setDateRange(undefined); // Reset form
    } catch (err: any) {
      console.error("Request error:", err);
      toast.error(err.message || "Failed to send request");
    } finally {
      setBookingLoading(false); // ← CRITICAL: Always reset loading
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
      if (!selectedBookingId) {
        toast.error("Please select a booking to review");
        return;
      }
      await api.addReview({
        listingId: listing.id,
        rating: reviewRating,
        comment: reviewComment,
        bookingId: selectedBookingId,
      });
      toast.success("Review posted successfully!");
      setReviewComment("");
      setReviewRating(5);
      // Refresh reviews and eligibility
      fetchReviews(1, reviewSortBy, false);
      const eligible = await api.getEligibleBookings(listing.id);
      setEligibleBookings(eligible);
      if (eligible.length > 0) {
        setSelectedBookingId(eligible[0].id.toString());
      } else {
        setSelectedBookingId("");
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
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-primary" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-semibold mb-4">Listing not found</div>
          <Button onClick={() => router.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-background min-h-screen"
    >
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
            className="absolute bottom-6 right-6 gap-2 bg-white/90 backdrop-blur-md hover:bg-white text-black font-bold shadow-lg"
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
              className="flex justify-between items-start"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 px-4 py-1.5 text-sm font-semibold rounded-full">
                    {listing.type}
                  </Badge>
                  <div className="flex items-center gap-1 text-yellow-500 bg-yellow-50 px-3 py-1 rounded-full text-xs font-bold border border-yellow-100">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {listing.rating} ({listing.reviewCount} reviews)
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
                  <div className="flex items-center bg-muted/50 px-3 py-1.5 rounded-xl text-sm">
                    <MapPin className="h-4 w-4 mr-2 text-primary" />
                    {listing.location.city}, {listing.location.country}
                  </div>
                  <div className="flex items-center bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl text-sm font-medium border border-emerald-100">
                    <Zap className="h-4 w-4 mr-2" />
                    Rare find: usually booked
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={toggleWishlist}
                  className={`rounded-full h-12 w-12 transition-all ${inWishlist ? "bg-red-50 border-red-200 text-red-500" : "hover:bg-muted"}`}
                >
                  <Heart
                    className={`h-5 w-5 ${inWishlist ? "fill-current" : ""}`}
                  />
                </Button>
                <Button variant="outline" size="icon" className="rounded-full h-12 w-12">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-3 gap-4 p-6 bg-muted/30 rounded-3xl border border-muted"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white rounded-2xl shadow-sm">
                  <Eye className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-bold">{listing.today_views}</p>
                  <p className="text-xs text-muted-foreground">Views today</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white rounded-2xl shadow-sm">
                  <ShoppingBag className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xl font-bold">{listing.order_count}</p>
                  <p className="text-xs text-muted-foreground">Total bookings</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white rounded-2xl shadow-sm">
                  <ShieldCheck className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xl font-bold">Verified</p>
                  <p className="text-xs text-muted-foreground">Certified host</p>
                </div>
              </div>
            </motion.div>

            <section className="space-y-6">
              <h2 className="text-3xl font-bold tracking-tight">Experience this {listing.type}</h2>
              <div className="prose prose-slate max-w-none">
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {listing.description}
                </p>
              </div>
            </section>

            <hr className="border-muted/50" />

            <section className="scroll-mt-24" id="amenities">
              <h2 className="text-3xl font-bold mb-8">What this place offers</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {listing.amenities.map((amenity, idx) => (
                  <motion.div
                    key={amenity}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-4 p-4 rounded-2xl border bg-card hover:bg-accent hover:border-primary/30 transition-all duration-300 group"
                  >
                    <div className="p-3 bg-primary/5 group-hover:bg-primary/10 rounded-xl transition-colors">
                      {amenityIcons[amenity as keyof typeof amenityIcons] || (
                        <Wifi className="h-5 w-5" />
                      )}
                    </div>
                    <span className="font-medium">{amenity}</span>
                  </motion.div>
                ))}
              </div>
            </section>
          </main>

          {/* Premium Sidebar */}
          <aside className="lg:col-span-1 mt-12 lg:mt-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="sticky top-24"
            >
              <Card className="overflow-hidden border-0 shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-[2.5rem] bg-white/70 backdrop-blur-2xl ring-1 ring-black/[0.05]">
                <CardHeader className="p-8 pb-4">
                  <div className="flex justify-between items-baseline">
                    <CardTitle className="text-4xl font-extrabold flex items-baseline gap-1">
                      {formatPrice(listing.price)}
                      <span className="text-lg font-medium text-muted-foreground">
                        /night
                      </span>
                    </CardTitle>
                  </div>
                </CardHeader>

                <CardContent className="p-8 pt-0 space-y-6">
                  {/* Dates */}
                  <div className="space-y-3">
                    <Label className="text-lg font-semibold">Select Dates</Label>
                    <div className="border-2 border-dashed border-muted rounded-2xl p-6 bg-card/50 backdrop-blur-sm">
                      <DayPicker
                        mode="range"
                        selected={dateRange}
                        onSelect={setDateRange}
                        numberOfMonths={1}
                        disabled={{ before: today }}
                        className="w-full"
                      />
                    </div>
                  </div>

                  {/* Guests - COMPLETE SECTION */}
                  <div className="space-y-3">
                    <Label className="text-lg font-semibold">Guests</Label>
                    <Input
                      type="number"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value) || 1)}
                      min={1}
                      className="text-xl h-16 text-center font-semibold border-2 hover:border-primary/50"
                    />
                  </div>

                  {/* Message to Owner */}
                  <div className="space-y-3">
                    <Label className="text-lg font-semibold">
                      Message to Owner
                    </Label>
                    <div className="relative">
                      <textarea
                        value={messageToOwner}
                        onChange={(e) => setMessageToOwner(e.target.value)}
                        placeholder="Hi! I'd love to book this... Any special offers?"
                        className="w-full p-4 pr-12 h-28 resize-none rounded-xl border-2 border-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
                        maxLength={500}
                      />
                      <div className="absolute bottom-2 right-3 text-xs text-muted-foreground">
                        {messageToOwner.length}/500
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Share requirements or special requests
                    </p>
                  </div>

                  {/* Request Offer Button */}
                  <Button
                    size="lg"
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-xl h-16 font-bold shadow-xl hover:shadow-2xl"
                    onClick={handleRequestOffer}
                    disabled={
                      bookingLoading || !dateRange?.from || !dateRange?.to
                    }
                  >
                    {bookingLoading ? (
                      <>
                        <Loader2 className="animate-spin mr-3 h-6 w-6" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Clock className="h-6 w-6 mr-3" />
                        Send Offer Request
                      </>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full h-14 rounded-[1.25rem] border-2 flex items-center justify-center gap-3 hover:bg-primary/5 transition-all active:scale-95"
                    onClick={handleChatWithVendor}
                  >
                    <MessageCircle className="h-5 w-5 text-primary" />
                    <span className="font-bold">Chat with Vendor</span>
                  </Button>

                  {/* Price Preview */}
                  <AnimatePresence>
                    {nights > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-6 bg-primary/5 rounded-[1.5rem] border border-primary/10 overflow-hidden"
                      >
                        <div className="flex justify-between items-center mb-4">
                          <span className="font-bold text-primary">Price Breakdown</span>
                          <Badge variant="secondary" className="text-[10px] uppercase tracking-wider font-bold">Offer Request</Badge>
                        </div>
                        <div className="space-y-3 text-sm">
                          <div className="flex justify-between text-muted-foreground">
                            <span>{formatPrice(listing.price)} × {nights} nights</span>
                            <span className="font-medium text-foreground">{formatPrice(listing.price * nights)}</span>
                          </div>
                          <div className="flex justify-between text-muted-foreground">
                            <span>Service fee</span>
                            <span className="font-medium text-emerald-600">Calculated later</span>
                          </div>
                          <div className="pt-3 border-t border-primary/10 flex justify-between items-center">
                            <span className="text-lg font-bold">Total Estimated</span>
                            <span className="text-2xl font-black text-primary">{formatPrice(totalPrice)}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <p className="text-center text-[10px] uppercase tracking-widest text-muted-foreground font-bold pt-4">
                    Verified Property · Secure Request
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </aside>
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
                    <Star className="h-8 w-8 fill-yellow-400 text-yellow-400" />
                    {listing.rating} · {totalReviewsCount} reviews
                  </h2>
                  <p className="text-muted-foreground">Insights from travelers like you</p>
                </div>

                <div className="w-full md:w-64">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Sort reviews by</Label>
                  <Select value={reviewSortBy} onValueChange={setReviewSortBy}>
                    <SelectTrigger className="h-12 rounded-xl bg-white border-2">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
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
                className="bg-white/50 backdrop-blur-xl border border-muted rounded-[3rem] p-10 shadow-xl h-fit sticky top-24"
              >
                <h3 className="text-2xl font-extrabold mb-8 tracking-tight">Share Your Experience</h3>

                {eligibleBookings.length > 0 ? (
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <Label className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Select verified booking</Label>
                      <Select value={selectedBookingId} onValueChange={setSelectedBookingId}>
                        <SelectTrigger className="w-full h-14 rounded-2xl border-2 border-muted focus:border-primary bg-white/50 font-medium">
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

                    <div className="space-y-3">
                      <Label className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Your overall rating</Label>
                      <div className="flex gap-3">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <motion.button
                            key={star}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setReviewRating(star)}
                            className={`h-14 w-14 rounded-2xl flex items-center justify-center transition-all ${reviewRating >= star ? "bg-primary text-white shadow-[0_10px_20px_rgba(0,0,0,0.1)]" : "bg-white border-2 border-muted text-muted-foreground hover:border-primary/30"}`}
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
                        className="w-full p-6 h-40 rounded-[2rem] border-2 border-muted focus:border-primary focus:ring-4 focus:ring-primary/5 bg-white/50 transition-all resize-none text-lg"
                      />
                    </div>

                    <Button
                      onClick={handleSubmitReview}
                      disabled={submittingReview || reviewComment.length < 10}
                      className="w-full h-16 font-black text-lg rounded-2xl group relative overflow-hidden active:scale-95 transition-all shadow-lg hover:shadow-2xl"
                    >
                      {submittingReview ? (
                        <Loader2 className="animate-spin mr-2 h-6 w-6" />
                      ) : (
                        <>
                          <Send className="mr-2 h-5 w-5 transition-transform group-hover:translate-x-2 group-hover:-translate-y-2" />
                          Submit Verified Review
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="bg-primary/5 border-2 border-dashed border-primary/20 rounded-[2.5rem] p-10 text-center">
                    <div className="p-5 bg-white w-fit mx-auto rounded-3xl shadow-sm mb-6">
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
                className="bg-primary/5 border border-primary/10 rounded-[3rem] p-12 text-center h-fit sticky top-24"
              >
                <div className="p-4 bg-white w-fit mx-auto rounded-full mb-6 shadow-sm">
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
    </motion.div>
  );
}
