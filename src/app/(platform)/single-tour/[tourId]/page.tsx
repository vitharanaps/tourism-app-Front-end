"use client";
import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  Star,
  MapPin,
  Calendar,
  Users,
  Navigation,
  Clock,
  Shield,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  MessageCircle,
  Loader2,
  CreditCard,
  Info,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatPrice } from "@/lib/utils";
import { api } from "@/lib/api";
import { addViewedItem } from "@/lib/viewedStorage";
import { useAuth } from "@/contexts/AuthContext";
import { useSocket } from "@/contexts/SocketContext";
import { useWishlist } from "@/contexts/WishlistContext";

interface TourSchedule {
  schedule_id: number;
  start_date: string;
  end_date: string;
  total_seats: number;
  booked_seats: number;
  available_seats: number;
  status: string;
}

interface Review {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
  user_name: string;
  user_email: string;
  tour_id?: number;
  listing_id?: number;
  item_title?: string;
}

interface Tour {
  id: number;
  title: string;
  description: string;
  from_location: string;
  to_location: string;
  price_per_seat: number;
  currency: string;
  images: string[];
  number_of_days: number;
  vendor_id: number;
  business_id?: number;
  schedules: TourSchedule[];
  reviews: Review[];
  avg_rating: number;
  review_count: number;
  business_reviews?: Review[];
  business_avg_rating?: number;
  business_review_count?: number;
  related_tours?: any[];
}

export default function SingleTourPage() {
  const { tourId } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { openChat } = useSocket();
  const { wishlistIds, toggleWishlist } = useWishlist();

  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSchedule, setSelectedSchedule] = useState<TourSchedule | null>(null);
  const [selectedSeats, setSelectedSeats] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [tourReviews, setTourReviews] = useState<Review[]>([]);
  const [eligibleBookings, setEligibleBookings] = useState<any[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [selectedBookingId, setSelectedBookingId] = useState<string>("");
  const [complaintSubject, setComplaintSubject] = useState("");
  const [complaintDescription, setComplaintDescription] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [submittingComplaint, setSubmittingComplaint] = useState(false);

  const isInWishlist = tour ? wishlistIds.has(Number(tour.id)) : false;

  useEffect(() => {
    if (tourId) {
      fetchTour();
      fetchTourReviews();
      if (user) {
        fetchEligibleBookings();
      }
    }
  }, [tourId, user]);

  // Refresh tour data when opening booking modal to get latest availability
  const handleOpenBookingModal = async () => {
    if (!selectedSchedule) {
      toast.error("Please select a schedule");
      return;
    }
    // Refresh to get latest availability
    await fetchTour();
    setShowBookingModal(true);
  };

  const fetchTour = async () => {
    try {
      setLoading(true);
      const data = await api.getTourById(tourId as string);
      setTour(data);
      addViewedItem({
        id: data.id,
        type: "tour",
        title: data.title,
        image: Array.isArray(data.images) ? data.images[0] : data.images,
        price: data.price_per_seat,
        currency: data.currency,
        city: data.from_location || data.to_location,
      });
      if (data.schedules && data.schedules.length > 0) {
        // If we have a selected schedule, try to find it in the refreshed data
        if (selectedSchedule) {
          const refreshedSchedule = data.schedules.find(
            (s: TourSchedule) => s.schedule_id === selectedSchedule.schedule_id
          );
          if (refreshedSchedule) {
            setSelectedSchedule(refreshedSchedule);
          } else {
            // If selected schedule no longer exists, select the first one
            setSelectedSchedule(data.schedules[0]);
          }
        } else {
          setSelectedSchedule(data.schedules[0]);
        }
      }
    } catch (error: any) {
      console.error("Failed to fetch tour:", error);
      toast.error(error.message || "Failed to load tour");
    } finally {
      setLoading(false);
    }
  };

  const fetchTourReviews = async () => {
    if (!tourId) return;
    try {
      const data = await api.getTourReviews(tourId as string, 1, 10, 'newest');
      setTourReviews(data.reviews || []);
    } catch (err) {
      console.error("Failed to fetch tour reviews", err);
    }
  };

  const fetchEligibleBookings = async () => {
    if (!tourId || !user) return;
    try {
      const bookings = await api.getEligibleBookings(undefined, tourId as string);
      setEligibleBookings(bookings || []);
      if (bookings && bookings.length > 0) {
        setSelectedBookingId(bookings[0].id.toString());
      }
    } catch (err) {
      console.error("Failed to fetch eligible bookings", err);
    }
  };

  const handleSubmitReview = async () => {
    if (!tour || !selectedBookingId) {
      toast.error("Please select a booking to review");
      return;
    }
    if (!reviewComment.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    setSubmittingReview(true);
    try {
      await api.addReview({
        tourId: tour.id.toString(),
        bookingId: selectedBookingId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      toast.success("Review submitted successfully!");
      setShowReviewModal(false);
      setReviewComment("");
      setReviewRating(5);
      fetchTourReviews();
      fetchTour(); // Refresh tour to update rating
      fetchEligibleBookings(); // Refresh eligible bookings
    } catch (err: any) {
      console.error("Review submission error:", err);
      toast.error(err.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSubmitComplaint = async () => {
    if (!complaintSubject.trim() || !complaintDescription.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setSubmittingComplaint(true);
    try {
      await api.createComplaint({
        tourId: tour?.id.toString(),
        bookingId: selectedBookingId || undefined,
        complaintType: 'tour',
        subject: complaintSubject.trim(),
        description: complaintDescription.trim(),
      });
      toast.success("Complaint submitted successfully! Admin will review it soon.");
      setShowComplaintModal(false);
      setComplaintSubject("");
      setComplaintDescription("");
    } catch (err: any) {
      console.error("Complaint submission error:", err);
      toast.error(err.message || "Failed to submit complaint");
    } finally {
      setSubmittingComplaint(false);
    }
  };

  const handleBookSeats = async () => {
    // TOUR_SEAT_BOOKING_DISABLED – re-enable when reusing tour seat booking
    toast.info("Tour seat booking is temporarily disabled.");
    return;
    /*
    if (!user) {
      toast.error("Please login to book seats");
      router.push("/login");
      return;
    }

    if (!selectedSchedule) {
      toast.error("Please select a schedule");
      return;
    }

    if (selectedSeats < 1) {
      toast.error("Please select at least 1 seat");
      return;
    }

    // Double-check availability before booking
    if (selectedSeats > selectedSchedule.available_seats) {
      toast.error(`Only ${selectedSchedule.available_seats} seats available. Please refresh and try again.`);
      // Refresh tour data to get latest availability
      fetchTour();
      return;
    }

    setBookingLoading(true);
    try {
      const totalPrice = selectedSeats * tour!.price_per_seat;
      await api.bookTourSeats({
        tourScheduleId: selectedSchedule.schedule_id,
        seats: selectedSeats,
        totalPrice,
        currency: tour!.currency,
      });

      toast.success(`Successfully booked ${selectedSeats} seat(s)!`);
      setShowBookingModal(false);
      // Refresh tour data to update availability
      fetchTour();
      // Redirect to user bookings
      setTimeout(() => {
        router.push("/userBooking");
      }, 1500);
    } catch (error: any) {
      console.error("Booking error:", error);
      toast.error(error.message || "Failed to book seats");
    } finally {
      setBookingLoading(false);
    }
    */
  };

  const nextImage = () => {
    if (tour && tour.images.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % tour.images.length);
    }
  };

  const prevImage = () => {
    if (tour && tour.images.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + tour.images.length) % tour.images.length);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground font-medium">Loading tour details...</p>
        </div>
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8 rounded-3xl bg-card border border-muted shadow-xl">
          <div className="text-2xl font-black mb-4 text-foreground">Tour not found</div>
          <p className="text-muted-foreground mb-8 font-medium">The tour you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => router.back()} className="rounded-2xl h-12 px-8 font-bold">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const totalPrice = selectedSeats * tour.price_per_seat;

  // Calculate days based on selected schedule or use tour's number_of_days
  const calculateDays = (): number => {
    if (selectedSchedule) {
      const start = new Date(selectedSchedule.start_date);
      const end = new Date(selectedSchedule.end_date);
      
      // Normalize dates to midnight for accurate day calculation
      const startDate = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const endDate = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      
      // Calculate difference in days
      const diffTime = endDate.getTime() - startDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end days
      
      // Ensure at least 1 day
      return Math.max(1, diffDays);
    }
    return tour.number_of_days || 1;
  };

  const tourDays = calculateDays();

  // Check if selected schedule is less than 5 hours away
  const isBookingDisabled = (): boolean => {
    if (!selectedSchedule) return true;
    const startDate = new Date(selectedSchedule.start_date);
    const now = new Date();
    const hoursUntilStart = (startDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursUntilStart < 5;
  };

  const bookingDisabled = isBookingDisabled();

  return (
    <div className="min-h-screen bg-background">
      {/* Header with Back Button */}
      <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="relative aspect-video rounded-3xl overflow-hidden bg-muted">
              {tour.images && tour.images.length > 0 ? (
                <>
                  <Image
                    src={tour.images[currentImageIndex]}
                    alt={tour.title}
                    fill
                    className="object-cover"
                    priority
                  />
                  {tour.images.length > 1 && (
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background rounded-full h-12 w-12"
                        onClick={prevImage}
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background rounded-full h-12 w-12"
                        onClick={nextImage}
                      >
                        <ChevronRight className="h-5 w-5" />
                      </Button>
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                        {tour.images.map((_, idx) => (
                          <div
                            key={idx}
                            className={`h-2 rounded-full transition-all ${
                              idx === currentImageIndex ? "w-8 bg-white" : "w-2 bg-white/50"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  No images available
                </div>
              )}
            </div>

            {/* Tour Details */}
            <Card className="border-2">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-3xl font-black mb-2">{tour.title}</CardTitle>
                    <div className="flex items-center gap-4 text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Navigation className="h-4 w-4" />
                        <span className="font-medium">{tour.from_location}</span>
                      </div>
                      <span>→</span>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        <span className="font-medium">{tour.to_location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full"
                      onClick={() => toggleWishlist(tour.id)}
                    >
                      <Heart className={`h-5 w-5 ${isInWishlist ? "fill-red-500 text-red-500" : ""}`} />
                    </Button>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <Share2 className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full"
                      onClick={() => openChat(String(tour.vendor_id), null, "Tour Vendor")}
                    >
                      <MessageCircle className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Rating & Reviews */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-xl font-bold">{tour.avg_rating.toFixed(1)}</span>
                  </div>
                  <span className="text-muted-foreground">
                    ({tour.review_count} {tour.review_count === 1 ? "review" : "reviews"})
                  </span>
                  <Badge variant="secondary" className="ml-auto">
                    {tourDays} {tourDays === 1 ? "Day" : "Days"}
                  </Badge>
                </div>

                <Separator />

                {/* Description */}
                <div>
                  <h3 className="text-xl font-bold mb-3">About this tour</h3>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                    {tour.description || "No description available."}
                  </p>
                </div>

                <Separator />

                {/* Schedules */}
                <div>
                  <h3 className="text-xl font-bold mb-4">Available Dates</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tour.schedules && tour.schedules.length > 0 ? (
                      tour.schedules.map((schedule) => (
                        <Card
                          key={schedule.schedule_id}
                          className={`cursor-pointer transition-all ${
                            selectedSchedule?.schedule_id === schedule.schedule_id
                              ? "border-primary border-2 shadow-lg"
                              : "hover:border-primary/50"
                          }`}
                          onClick={() => setSelectedSchedule(schedule)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="flex items-center gap-2 mb-2">
                                  <Calendar className="h-4 w-4 text-muted-foreground" />
                                  <span className="font-bold">
                                    {new Date(schedule.start_date).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    })}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Clock className="h-3 w-3" />
                                  <span>
                                    {(() => {
                                      const start = new Date(schedule.start_date);
                                      const end = new Date(schedule.end_date);
                                      
                                      // Normalize dates to midnight for accurate day calculation
                                      const startDate = new Date(start.getFullYear(), start.getMonth(), start.getDate());
                                      const endDate = new Date(end.getFullYear(), end.getMonth(), end.getDate());
                                      
                                      // Calculate difference in days
                                      const diffTime = endDate.getTime() - startDate.getTime();
                                      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end days
                                      const days = Math.max(1, diffDays);
                                      
                                      return `${new Date(schedule.end_date).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                      })} • ${days} ${days === 1 ? "Day" : "Days"}`;
                                    })()}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                  <Users className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-sm font-medium">
                                    {schedule.available_seats} of {schedule.total_seats} seats available
                                  </span>
                                </div>
                              </div>
                              {selectedSchedule?.schedule_id === schedule.schedule_id && (
                                <CheckCircle2 className="h-5 w-5 text-primary" />
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <p className="text-muted-foreground col-span-2">No schedules available</p>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Reviews Section */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold">
                      Reviews ({tour.review_count || tourReviews.length})
                    </h3>
                    {user && eligibleBookings.length > 0 && (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowReviewModal(true)}
                        >
                          Write a Review
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowComplaintModal(true)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <AlertTriangle className="h-4 w-4 mr-1" />
                          File Complaint
                        </Button>
                      </div>
                    )}
                  </div>
                  {tourReviews.length > 0 ? (
                    <div className="space-y-4">
                      {tourReviews.map((review) => (
                        <Card key={review.id}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="font-bold">{review.user_name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {new Date(review.created_at).toLocaleDateString()}
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < review.rating
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-muted-foreground"
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-muted-foreground">{review.comment}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Business Reviews Section */}
            {tour.business_reviews && tour.business_reviews.length > 0 && (
              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="text-2xl font-black">
                    Business Reviews & Ratings
                  </CardTitle>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="text-xl font-bold">
                        {tour.business_avg_rating?.toFixed(1) || "0.0"}
                      </span>
                    </div>
                    <span className="text-muted-foreground">
                      ({tour.business_review_count || 0} {tour.business_review_count === 1 ? "review" : "reviews"})
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {tour.business_reviews.slice(0, 5).map((review: Review) => (
                      <Card key={review.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="font-bold">{review.user_name}</div>
                              <div className="text-sm text-muted-foreground">
                                {new Date(review.created_at).toLocaleDateString()}
                              </div>
                              {review.item_title && (review.tour_id || review.listing_id) && (
                                <div className="mt-1">
                                  <Button
                                    variant="link"
                                    className="h-auto p-0 text-xs text-primary hover:underline"
                                    onClick={() => {
                                      if (review.tour_id) {
                                        router.push(`/single-tour/${review.tour_id}`);
                                      } else if (review.listing_id) {
                                        router.push(`/singleProduct/${review.listing_id}`);
                                      }
                                    }}
                                  >
                                    Reviewed: {review.item_title} →
                                  </Button>
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < review.rating
                                      ? "fill-yellow-400 text-yellow-400"
                                      : "text-muted-foreground"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-muted-foreground">{review.comment}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Related Tours Section */}
            {tour.related_tours && tour.related_tours.length > 0 && (
              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="text-2xl font-black">Related Tours</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tour.related_tours.map((relatedTour: any) => {
                      const availableSeats = relatedTour.available_seats || 0;
                      return (
                        <Card
                          key={relatedTour.id}
                          className="cursor-pointer hover:shadow-lg transition-all"
                          onClick={() => router.push(`/single-tour/${relatedTour.id}`)}
                        >
                          <CardContent className="p-4">
                            <div className="space-y-2">
                              <h4 className="font-bold text-lg line-clamp-2">{relatedTour.title}</h4>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Navigation className="h-4 w-4" />
                                <span>{relatedTour.from_location}</span>
                                <span>→</span>
                                <MapPin className="h-4 w-4" />
                                <span>{relatedTour.to_location}</span>
                              </div>
                              <div className="flex items-center justify-between pt-2">
                                <div>
                                  <div className="text-xl font-black text-primary">
                                    {formatPrice(relatedTour.price_per_seat)}
                                  </div>
                                  <div className="text-xs text-muted-foreground">per seat</div>
                                </div>
                                <Badge variant={availableSeats > 0 ? "default" : "secondary"}>
                                  {availableSeats > 0 ? `${availableSeats} seats` : "Sold Out"}
                                </Badge>
                              </div>
                              <Button
                                className="w-full mt-2"
                                variant={availableSeats > 0 ? "default" : "outline"}
                                disabled={availableSeats === 0}
                              >
                                {availableSeats > 0 ? "View Tour" : "Sold Out"}
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Booking Widget */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="border-2 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-black">Book Your Seats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Price Display */}
                  <div>
                    <div className="text-3xl font-black text-primary mb-1">
                      {formatPrice(tour.price_per_seat)}
                    </div>
                    <div className="text-sm text-muted-foreground">per seat</div>
                  </div>

                  <Separator />

                  {/* Schedule Selection */}
                  {selectedSchedule ? (
                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-bold mb-2 block">Selected Date</Label>
                        <div className="p-3 bg-muted rounded-lg">
                          <div className="flex items-center gap-2 mb-1">
                            <Calendar className="h-4 w-4" />
                            <span className="font-medium">
                              {new Date(selectedSchedule.start_date).toLocaleDateString("en-US", {
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {selectedSchedule.available_seats} seats available
                          </div>
                          {(() => {
                            const start = new Date(selectedSchedule.start_date);
                            const end = new Date(selectedSchedule.end_date);
                            
                            // Normalize dates to midnight for accurate day calculation
                            const startDate = new Date(start.getFullYear(), start.getMonth(), start.getDate());
                            const endDate = new Date(end.getFullYear(), end.getMonth(), end.getDate());
                            
                            // Calculate difference in days
                            const diffTime = endDate.getTime() - startDate.getTime();
                            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end days
                            const days = Math.max(1, diffDays);
                            
                            return (
                              <div className="text-xs text-muted-foreground mt-1">
                                Duration: {days} {days === 1 ? "Day" : "Days"}
                              </div>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Seat Selection */}
                      <div>
                        <Label className="text-sm font-bold mb-2 block">Number of Seats</Label>
                        <div className="flex items-center gap-4">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 rounded-full"
                            onClick={() => setSelectedSeats(Math.max(1, selectedSeats - 1))}
                            disabled={selectedSeats <= 1}
                          >
                            -
                          </Button>
                          <Input
                            type="number"
                            min={1}
                            max={selectedSchedule.available_seats}
                            value={selectedSeats}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 1;
                              setSelectedSeats(Math.min(Math.max(1, val), selectedSchedule.available_seats));
                            }}
                            className="text-center text-lg font-bold w-20"
                          />
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 rounded-full"
                            onClick={() =>
                              setSelectedSeats(Math.min(selectedSeats + 1, selectedSchedule.available_seats))
                            }
                            disabled={selectedSeats >= selectedSchedule.available_seats}
                          >
                            +
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Maximum {selectedSchedule.available_seats} seats available
                        </p>
                      </div>

                      <Separator />

                      {/* Price Summary */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            {selectedSeats} × {formatPrice(tour.price_per_seat)}
                          </span>
                          <span className="font-bold">{formatPrice(totalPrice)}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between text-lg font-black">
                          <span>Total</span>
                          <span className="text-primary">{formatPrice(totalPrice)}</span>
                        </div>
                      </div>

                      {/* Book Button */}
                      <Button
                        className="w-full h-14 text-lg font-black shadow-lg"
                        onClick={handleOpenBookingModal}
                        disabled={bookingLoading || selectedSeats < 1 || selectedSeats > selectedSchedule.available_seats || bookingDisabled}
                        title={bookingDisabled ? "Booking is disabled. Trip starts in less than 5 hours." : ""}
                      >
                        {bookingLoading ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin mr-2" />
                            Booking...
                          </>
                        ) : bookingDisabled ? (
                          <>
                            <AlertTriangle className="h-5 w-5 mr-2" />
                            Booking Closed
                          </>
                        ) : (
                          <>
                            <CreditCard className="h-5 w-5 mr-2" />
                            Book {selectedSeats} {selectedSeats === 1 ? "Seat" : "Seats"}
                          </>
                        )}
                      </Button>
                      {bookingDisabled && (
                        <p className="text-xs text-red-600 dark:text-red-400 text-center mt-2">
                          Booking is disabled. Trip starts in less than 5 hours.
                        </p>
                      )}

                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Shield className="h-4 w-4" />
                        <span>Secure booking • Free cancellation</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Info className="h-8 w-8 mx-auto mb-2" />
                      <p>Please select a date to continue</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Confirmation Modal */}
      <AnimatePresence>
        {showBookingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => !bookingLoading && setShowBookingModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-background rounded-3xl p-8 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-2xl font-black mb-4">Confirm Booking</h3>
              <div className="space-y-4 mb-6">
                <div>
                  <Label className="text-sm text-muted-foreground">Tour</Label>
                  <p className="font-bold">{tour.title}</p>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Date</Label>
                  <p className="font-bold">
                    {selectedSchedule &&
                      new Date(selectedSchedule.start_date).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                  </p>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Available Seats</Label>
                  <p className="font-bold text-teal-600">{selectedSchedule?.available_seats || 0} seats remaining</p>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Seats to Book</Label>
                  <p className="font-bold">{selectedSeats}</p>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-black">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(totalPrice)}</span>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowBookingModal(false)}
                  disabled={bookingLoading}
                >
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleBookSeats} disabled={bookingLoading}>
                  {bookingLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    "Confirm & Book"
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Review Modal */}
      <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
            <DialogDescription>
              Share your experience with this tour
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {eligibleBookings.length > 0 && (
              <div>
                <Label>Select Booking</Label>
                <select
                  className="w-full p-2 border rounded-md"
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                >
                  {eligibleBookings.map((booking) => (
                    <option key={booking.id} value={booking.id}>
                      Booking #{booking.id} - {new Date(booking.end_date).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <Label>Rating</Label>
              <div className="flex gap-2 mt-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setReviewRating(rating)}
                    className="focus:outline-none"
                  >
                    <Star
                      className={`h-8 w-8 ${
                        rating <= reviewRating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Your Review</Label>
              <Textarea
                placeholder="Share your experience..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows={5}
                className="mt-2"
              />
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowReviewModal(false)}
                disabled={submittingReview}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleSubmitReview}
                disabled={submittingReview || !reviewComment.trim()}
              >
                {submittingReview ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Submitting...
                  </>
                ) : (
                  "Submit Review"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Complaint Modal */}
      <Dialog open={showComplaintModal} onOpenChange={setShowComplaintModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              File a Complaint
            </DialogTitle>
            <DialogDescription>
              Report an issue with this tour. Our admin team will review your complaint.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {eligibleBookings.length > 0 && (
              <div>
                <Label>Related Booking (Optional)</Label>
                <select
                  className="w-full p-2 border rounded-md"
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                >
                  <option value="">None</option>
                  {eligibleBookings.map((booking) => (
                    <option key={booking.id} value={booking.id}>
                      Booking #{booking.id} - {new Date(booking.end_date).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <Label>Subject</Label>
              <Input
                placeholder="Brief description of the issue"
                value={complaintSubject}
                onChange={(e) => setComplaintSubject(e.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                placeholder="Please provide detailed information about your complaint..."
                value={complaintDescription}
                onChange={(e) => setComplaintDescription(e.target.value)}
                rows={6}
                className="mt-2"
              />
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowComplaintModal(false)}
                disabled={submittingComplaint}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700"
                onClick={handleSubmitComplaint}
                disabled={submittingComplaint || !complaintSubject.trim() || !complaintDescription.trim()}
              >
                {submittingComplaint ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Submitting...
                  </>
                ) : (
                  "Submit Complaint"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
