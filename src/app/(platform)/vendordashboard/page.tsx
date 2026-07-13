"use client";
import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Eye,
  DollarSign,
  TrendingUp,
  Star,
  Edit,
  Banknote,
  Settings,
  MapPin,
  Loader2,
  MessageSquare,
  Send,
  X,
  Calendar,
  Trash2,
  MessageCircle,
  ExternalLink,
  Users,
  Navigation,
  User,
  Mail,
  Phone,
  Clock,
  RefreshCw,
  AlertTriangle,
  PartyPopper,
  CheckCircle2,
  Award,
  XCircle,
  AlertCircle,
  FileText,
  CreditCard,
  Building2,
  Tag,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { BarChart } from "@/components/charts/BarChart";
import { generateData } from "@/lib/mockData";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { format, differenceInDays, isSameDay, isWithinInterval, startOfDay, endOfDay, startOfMonth, endOfMonth } from "date-fns";
import { DayPicker, DayPickerProps } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { useSocket } from "@/contexts/SocketContext";
import { ChatView } from "@/components/chat/ChatView";
import { BusinessBadge } from "@/components/common/BusinessBadge";
import { BookingStepper } from "@/components/common/BookingStepper";


import { CreateTourModal } from "@/components/listings/CreateTourModal";
import { EditTourModal } from "@/components/listings/EditTourModal";

const mockData = generateData(5);

// TOUR_SEAT_BOOKING_DISABLED – set to false when re-enabling tour seat booking
const TOUR_SEAT_BOOKING_DISABLED = true;

// Bookings Calendar View Component
function BookingsCalendarView({ bookings, openChat, onBookingClick }: { bookings: any[]; openChat: (vendorId: string, listingId: string, recipientName: string, recipientImage?: string) => Promise<void>; onBookingClick: (booking: any) => void }) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());

  // Get bookings for a specific date
  const getBookingsForDate = (date: Date) => {
    return bookings.filter((booking) => {
      const startDate = booking.tour_start_date
        ? new Date(booking.tour_start_date)
        : booking.start_date
          ? new Date(booking.start_date)
          : null;
      const endDate = booking.tour_end_date
        ? new Date(booking.tour_end_date)
        : booking.end_date
          ? new Date(booking.end_date)
          : null;

      if (!startDate) return false;

      const dateStart = startOfDay(date);
      const dateEnd = endOfDay(date);

      // Check if date is within booking range
      if (endDate) {
        return isWithinInterval(date, {
          start: startOfDay(startDate),
          end: endOfDay(endDate),
        });
      } else {
        return isSameDay(startDate, date);
      }
    });
  };

  // Get active bookings (not cancelled)
  const getActiveBookingsForDate = (date: Date) => {
    return getBookingsForDate(date).filter(
      (b) => b.status !== "cancelled" && b.status !== "appealed"
    );
  };

  // Get cancelled bookings
  const getCancelledBookingsForDate = (date: Date) => {
    return getBookingsForDate(date).filter(
      (b) => b.status === "cancelled" || b.status === "appealed"
    );
  };

  const selectedDateBookings = selectedDate
    ? getBookingsForDate(selectedDate)
    : [];

  // Get all dates with bookings for modifiers
  const datesWithBookings = bookings
    .map((booking) => {
      const startDate = booking.tour_start_date
        ? new Date(booking.tour_start_date)
        : booking.start_date
          ? new Date(booking.start_date)
          : null;
      const endDate = booking.tour_end_date
        ? new Date(booking.tour_end_date)
        : booking.end_date
          ? new Date(booking.end_date)
          : null;
      return { startDate, endDate, booking };
    })
    .filter((item) => item.startDate);

  // Create modifiers for DayPicker
  const modifiers: DayPickerProps['modifiers'] = {
    hasActiveBooking: (date: Date) => {
      return datesWithBookings.some((item) => {
        if (!item.startDate || (item.booking.status === "cancelled" || item.booking.status === "appealed")) return false;
        if (item.endDate) {
          return isWithinInterval(date, {
            start: startOfDay(item.startDate),
            end: endOfDay(item.endDate),
          });
        }
        return isSameDay(item.startDate, date);
      });
    },
    hasCancelledBooking: (date: Date) => {
      return datesWithBookings.some((item) => {
        if (!item.startDate || (item.booking.status !== "cancelled" && item.booking.status !== "appealed")) return false;
        if (item.endDate) {
          return isWithinInterval(date, {
            start: startOfDay(item.startDate),
            end: endOfDay(item.endDate),
          });
        }
        return isSameDay(item.startDate, date);
      });
    },
  };

  const modifiersClassNames: DayPickerProps['modifiersClassNames'] = {
    hasActiveBooking: "relative after:content-[''] after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:bg-blue-500 after:rounded-full",
    hasCancelledBooking: "relative after:content-[''] after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:bg-red-400 after:rounded-full after:opacity-50",
    selected: "bg-blue-500 text-white rounded-full font-bold",
    today: "font-bold border-2 border-blue-300",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Calendar */}
      <div className="lg:col-span-2">
        <Card>
          <CardContent className="p-6">
            <DayPicker
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              month={selectedMonth}
              onMonthChange={setSelectedMonth}
              modifiers={modifiers}
              modifiersClassNames={modifiersClassNames}
              className="w-full"
            />
            <div className="mt-4 flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Active Booking</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-400 rounded-full opacity-50"></div>
                <span>Cancelled/Appealed</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Selected Date Bookings */}
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {selectedDate
                ? format(selectedDate, "EEEE, MMMM d, yyyy")
                : "Select a date"}
            </CardTitle>
            <CardDescription>
              {selectedDateBookings.length} booking
              {selectedDateBookings.length !== 1 ? "s" : ""} on this date
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedDateBookings.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-8 w-8 mx-auto mb-2 opacity-20" />
                <p className="text-sm">No bookings on this date</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {selectedDateBookings.map((booking) => {
                  const isTourBooking = booking.booking_type === "schedule_tour" || (booking.booking_type === "tour" && booking.tour_schedule_id && booking.seats_booked);
                  const isActive =
                    booking.status !== "cancelled" &&
                    booking.status !== "appealed";

                  return (
                    <Card
                      key={booking.id}
                      className={`border-2 cursor-pointer transition-all hover:shadow-md ${isActive
                        ? "border-blue-200 bg-blue-50/50 dark:bg-blue-900/10"
                        : "border-red-200 bg-red-50/50 dark:bg-red-900/10"
                        }`}
                      onClick={() => onBookingClick(booking)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-bold text-sm">
                                {booking.user_name || "Guest Customer"}
                              </p>
                              {isTourBooking && (
                                <Badge
                                  variant="secondary"
                                  className="bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300 text-[10px]"
                                >
                                  Seat Booking
                                </Badge>
                              )}
                              {!isActive && (
                                <Badge
                                  variant="destructive"
                                  className="text-[10px]"
                                >
                                  {booking.status?.toUpperCase()}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground truncate">
                              {booking.listing_title || "Tour Booking"}
                            </p>
                            {isTourBooking && (booking.seats_booked || booking.quantity) && (
                              <p className="text-[10px] text-muted-foreground mt-1">
                                {booking.seats_booked || booking.quantity} seat
                                {(booking.seats_booked || booking.quantity) !== 1
                                  ? "s"
                                  : ""}{" "}
                                booked
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-3 pt-3 border-t">
                          <div>
                            <p className="font-black text-blue-600 text-sm">
                              {formatPrice(booking.total_price)}
                            </p>
                            {booking.exchange_rate_lkr && (
                              <p className="text-[10px] text-muted-foreground mt-0.5">
                                Rate: 1 USD = {Number(booking.exchange_rate_lkr).toFixed(2)} LKR <br />
                                Total: {new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(Number(booking.total_price) * Number(booking.exchange_rate_lkr))}
                              </p>
                            )}
                            <p className="text-[10px] text-muted-foreground uppercase">
                              {booking.payment_method === 'cash' ? 'Pay at Property' : (booking.payment_method || "N/A")}
                            </p>
                          </div>
                          <Badge
                            className={
                              booking.payment_status === "paid"
                                ? "bg-emerald-500"
                                : "bg-orange-500"
                            }
                          >
                            {booking.payment_status?.toUpperCase() || "UNPAID"}
                          </Badge>
                        </div>
                        {booking.user_id && (
                          <Button
                            size="sm"
                            className="w-full mt-3 bg-blue-600 hover:bg-blue-700 h-7 text-[10px]"
                            onClick={() => {
                              openChat(
                                String(booking.user_id),
                                String(booking.listing_id || 0),
                                booking.user_name || "Customer"
                              );
                            }}
                          >
                            <MessageCircle className="h-3 w-3 mr-1" />
                            Chat with User
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function VendorDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const businessIdParam = searchParams.get("businessId");

  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(tabParam || "overview");

  useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const [title, setTitle] = useState("");
  const [type, setType] = useState<
    "hotel" | "restaurant" | "vehicle" | "activity" | "tour"
  >("vehicle");
  const [price, setPrice] = useState<number>(0);
  const currency = "USD";
  const [priceUnit, setPriceUnit] = useState("night");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingListing, setEditingListing] = useState<any>(null);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("Sri Lanka");
  const [amenities, setAmenities] = useState("");
  const [vendorChats, setVendorChats] = useState<any[]>([]);
  const [loadingChats, setLoadingChats] = useState(false);
  const [selectedChat, setSelectedChat] = useState<any | null>(null);
  const [deletingChat, setDeletingChat] = useState<string | number | null>(
    null
  );
  const { openChat } = useSocket();

  // Offer Request Logic
  const [userRequests, setUserRequests] = useState<any[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [offeredPrice, setOfferedPrice] = useState<number>(0);
  const [offerMessage, setOfferMessage] = useState("");

  // Booking Logic
  const [vendorBookings, setVendorBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  // Business Logic
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<any | null>(null);
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);
  const [showNewBusinessModal, setShowNewBusinessModal] = useState(false);
  const [newBusinessData, setNewBusinessData] = useState({
    name: "",
    type: "hotel",
    description: "",
    address: "",
    city: "",
    country: "Sri Lanka",
    email: "",
    phone: "",
    nic_url: "",
    registration_doc_url: "",
  });

  // Staff Logic
  const [businessStaff, setBusinessStaff] = useState<any[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffRole, setNewStaffRole] = useState("manager");
  const [staffToRemove, setStaffToRemove] = useState<{ id: number; name?: string; email?: string } | null>(null);
  const [removingStaffId, setRemovingStaffId] = useState<number | null>(null);

  // Listing Logic
  const [listings, setListings] = useState<any[]>([]);
  const [loadingListings, setLoadingListings] = useState(false);

  // Tours (seat booking) Logic
  const [tours, setTours] = useState<any[]>([]);
  const [loadingTours, setLoadingTours] = useState(false);

  // Reviews & Complaints Logic
  const [vendorReviews, setVendorReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [vendorComplaints, setVendorComplaints] = useState<any[]>([]);
  const [loadingComplaints, setLoadingComplaints] = useState(false);

  // Tour Reviews & Complaints Logic
  const [tourReviews, setTourReviews] = useState<any[]>([]);
  const [loadingTourReviews, setLoadingTourReviews] = useState(false);
  const [tourComplaints, setTourComplaints] = useState<any[]>([]);
  const [loadingTourComplaints, setLoadingTourComplaints] = useState(false);
  const [tourReviewsTab, setTourReviewsTab] = useState('tour-list');

  // Unread Counts
  const [unreadCounts, setUnreadCounts] = useState({
    offers: 0,
    bookings: 0,
    reviews: 0,
    messages: 0
  });

  // Tour Request Bids Logic
  const [vendorBids, setVendorBids] = useState<any[]>([]);
  const [loadingBids, setLoadingBids] = useState(false);
  const [showCancelBidModal, setShowCancelBidModal] = useState(false);
  const [selectedBidToCancel, setSelectedBidToCancel] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancellingBid, setCancellingBid] = useState(false);

  // Booking View Toggle
  const [bookingView, setBookingView] = useState<"list" | "calendar">("list");

  // Booking Details Modal
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [showBookingDetailsModal, setShowBookingDetailsModal] = useState(false);

  // Cancel Booking Modal (reason required for admin visibility)
  const [showCancelBookingModal, setShowCancelBookingModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<{ id: number; title?: string } | null>(null);
  const [cancelBookingReason, setCancelBookingReason] = useState("");
  const [cancellingBooking, setCancellingBooking] = useState(false);

  // Earnings & Payouts (10% commission) — date range for billing
  const [vendorEarnings, setVendorEarnings] = useState<{
    summary: {
      totalEarned: number;
      totalCommission: number;
      totalPayout: number;
      commissionRate: number;
      totalEarnedLkr?: number;
      totalCommissionLkr?: number;
      totalPayoutLkr?: number;
    };
    bookings: any[]
  } | null>(null);
  const [vendorPayoutsList, setVendorPayoutsList] = useState<any[]>([]);
  const [loadingEarnings, setLoadingEarnings] = useState(false);
  const [billingFromDate, setBillingFromDate] = useState<string>(() => format(startOfMonth(new Date()), "yyyy-MM-dd"));
  const [billingToDate, setBillingToDate] = useState<string>(() => format(endOfMonth(new Date()), "yyyy-MM-dd"));

  // Categories
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryId, setCategoryId] = useState<string>("");
  const [subcategoryId, setSubcategoryId] = useState<string>("");
  const [dashboardSubCategories, setDashboardSubCategories] = useState<any[]>(
    []
  );

  // Seat Booking Tour Logic
  const [showCreateTourModal, setShowCreateTourModal] = useState(false);
  const [showEditTourModal, setShowEditTourModal] = useState(false);
  const [editingTour, setEditingTour] = useState<any>(null);

  // Redirect if not authenticated or not authorized
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/");
        return;
      } else {
        // Allow staff (who might be 'user' role) to attempt fetching businesses
        fetchBusinesses();
        fetchCategories();
      }
    }
  }, [user, authLoading, router]);

  async function fetchCategories() {
    try {
      const data = await api.getCategories();
      setCategories(data);
      if (data.length > 0 && !newBusinessData.name) {
        setNewBusinessData((prev) => ({ ...prev, type: data[0].slug }));
      }
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  }

  async function fetchBusinesses() {
    setLoadingBusinesses(true);
    try {
      const data = await api.getMyBusinesses();
      setBusinesses(data);

      // If user is not an owner/admin and has no assigned businesses, deny access
      if (
        data.length === 0 &&
        user?.role !== "businessOwner" &&
        user?.role !== "admin"
      ) {
        toast.error("You don't have access to any business dashboards.");
        router.push("/");
        return;
      }

      // If businessId param exists, try to find and select that business
      if (businessIdParam) {
        const found = data.find(
          (b: any) => b.id.toString() === businessIdParam
        );
        if (found) {
          setSelectedBusiness(found);
        } else {
          // invalid business id in url
          setSelectedBusiness(null);
        }
      } else {
        // No param
        setSelectedBusiness(null);
      }
    } catch (error) {
      console.error("Failed to load businesses", error);
      toast.error("Failed to load businesses");
    } finally {
      setLoadingBusinesses(false);
    }
  }

  // React to URL changes if businesses are already loaded
  useEffect(() => {
    if (!loadingBusinesses && businesses.length > 0) {
      if (businessIdParam) {
        const found = businesses.find(
          (b: any) => b.id.toString() === businessIdParam
        );
        setSelectedBusiness(found || null);
      } else {
        setSelectedBusiness(null);
      }
    }
  }, [businessIdParam, loadingBusinesses, businesses]);

  // Reset states when business changes
  useEffect(() => {
    setSelectedChat(null);
    setVendorChats([]);
    setVendorBookings([]);
    setUserRequests([]);
    setListings([]);
    setTours([]);
    setBusinessStaff([]);
    setVendorBids([]);
  }, [selectedBusiness?.id]);

  // Initial data fetch when business is selected
  useEffect(() => {
    if (!selectedBusiness) return;

    // Always fetch core data when business is selected (for overview)
    fetchBookings();
    fetchVendorListings();
    fetchVendorTours();
  }, [selectedBusiness?.id]);

  useEffect(() => {
    if (!selectedBusiness) return;

    // Fetch all data for overview tab
    if (activeTab === "overview") {
      fetchBookings();
      fetchVendorListings();
      fetchVendorTours();
    }
    if (activeTab === "offers") fetchUserRequests();
    if (activeTab === "bookings") fetchBookings();
    if (activeTab === "bids") fetchVendorBids();
    if (activeTab === "listings") fetchVendorListings();
    if (activeTab === "tours") {
      fetchVendorTours();
      fetchBookings(); // Also fetch bookings for seat bookings tab
      if (tourReviewsTab === 'tour-reviews-complaints') {
        fetchTourReviews();
        fetchTourComplaints();
      }
    }
    if (activeTab === "messages") fetchChats();
    if (activeTab === "staff") fetchStaff();
    if (activeTab === "reviews-complaints") {
      fetchVendorReviews();
      fetchVendorComplaints();
    }
    if (activeTab === "payouts") fetchEarningsAndPayouts();
  }, [activeTab, selectedBusiness, tourReviewsTab]);

  async function fetchEarningsAndPayouts() {
    setLoadingEarnings(true);
    try {
      const params: { businessId?: string; fromDate?: string; toDate?: string } = {};
      if (selectedBusiness) params.businessId = String(selectedBusiness.id);
      if (billingFromDate) params.fromDate = billingFromDate;
      if (billingToDate) params.toDate = billingToDate;
      const [earnings, payoutsRes] = await Promise.all([
        api.getVendorEarnings(Object.keys(params).length ? params : undefined),
        api.getPayoutsVendor(Object.keys(params).length ? params : undefined),
      ]);
      setVendorEarnings(earnings);
      // setVendorPayoutsList(payoutsRes.payouts || []);
      setVendorPayoutsList(payoutsRes || []); // New structure is array of detailed payouts
    } catch (e) {
      console.error("Failed to fetch earnings", e);
      toast.error("Failed to load earnings");
      setVendorEarnings(null);
      setVendorPayoutsList([]);
    } finally {
      setLoadingEarnings(false);
    }
  }

  // Calculate unread counts
  useEffect(() => {
    if (!selectedBusiness) {
      setUnreadCounts({ offers: 0, bookings: 0, reviews: 0, messages: 0 });
      return;
    }

    // Calculate unread offers (pending requests without vendor offers)
    const unreadOffers = userRequests.filter(
      (r: any) => r.status === "pending" && !r.offer_id
    ).length;

    // Calculate unread bookings (pending or confirmed bookings from last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const unreadBookings = vendorBookings.filter((b: any) => {
      const bookingDate = new Date(b.created_at);
      return (
        (b.status === "pending" || b.status === "confirmed") &&
        bookingDate >= sevenDaysAgo
      );
    }).length;

    // Calculate unread reviews (reviews from last 7 days)
    const unreadReviews = vendorReviews.filter((r: any) => {
      const reviewDate = new Date(r.created_at);
      return reviewDate >= sevenDaysAgo;
    }).length;

    // Calculate unread messages (sum of unread_count from all chats)
    const unreadMessages = vendorChats.reduce(
      (sum: number, chat: any) => sum + (chat.unread_count || 0),
      0
    );

    setUnreadCounts({
      offers: unreadOffers,
      bookings: unreadBookings,
      reviews: unreadReviews,
      messages: unreadMessages,
    });
  }, [userRequests, vendorBookings, vendorReviews, vendorChats, selectedBusiness]);

  async function fetchVendorListings() {
    if (!selectedBusiness) return;
    setLoadingListings(true);
    try {
      const data = await api.getVendorListings({
        businessId: selectedBusiness.id,
      });
      const mappedListings = (data || []).map((item: any) => ({
        ...item,
        location: {
          address: item.address,
          city: item.city,
          country: item.country,
          coordinates: { lat: item.lat, lng: item.lng },
        },
      }));
      setListings(mappedListings);
    } catch (error: any) {
      console.error("Failed to load listings", error);
      toast.error("Failed to load listings");
    } finally {
      setLoadingListings(false);
    }
  }

  async function fetchVendorTours() {
    if (!selectedBusiness) return;
    setLoadingTours(true);
    try {
      const data = await api.getVendorTours({
        businessId: selectedBusiness.id,
      });
      setTours(data || []);
    } catch (error) {
      console.error("Failed to load tours", error);
      toast.error("Failed to load tours");
    } finally {
      setLoadingTours(false);
    }
  }

  async function fetchVendorReviews() {
    if (!selectedBusiness) return;
    setLoadingReviews(true);
    try {
      const response = await api.getVendorReviews({
        businessId: selectedBusiness.id,
        page: 1,
        limit: 50
      });
      setVendorReviews(response.reviews || []);
    } catch (error: any) {
      console.error("Failed to fetch reviews:", error);
      toast.error(error?.message || "Failed to load reviews");
      setVendorReviews([]);
    } finally {
      setLoadingReviews(false);
    }
  }

  async function fetchVendorComplaints() {
    if (!selectedBusiness) return;
    setLoadingComplaints(true);
    try {
      const response = await api.getVendorComplaints({
        businessId: selectedBusiness.id,
        page: 1,
        limit: 50
      });
      setVendorComplaints(response.complaints || []);
    } catch (error: any) {
      console.error("Failed to fetch complaints:", error);
      toast.error(error?.message || "Failed to load complaints");
      setVendorComplaints([]);
    } finally {
      setLoadingComplaints(false);
    }
  }

  async function fetchTourReviews() {
    if (!selectedBusiness) return;
    setLoadingTourReviews(true);
    try {
      const response = await api.getVendorReviews({
        businessId: selectedBusiness.id,
        page: 1,
        limit: 100
      });
      // Filter only tour reviews
      const tourOnlyReviews = (response.reviews || []).filter((review: any) => review.tour_id);
      setTourReviews(tourOnlyReviews);
    } catch (error: any) {
      console.error("Failed to fetch tour reviews:", error);
      toast.error(error?.message || "Failed to load tour reviews");
      setTourReviews([]);
    } finally {
      setLoadingTourReviews(false);
    }
  }

  async function fetchTourComplaints() {
    if (!selectedBusiness) return;
    setLoadingTourComplaints(true);
    try {
      const response = await api.getVendorComplaints({
        businessId: selectedBusiness.id,
        page: 1,
        limit: 100
      });
      // Filter only tour complaints
      const tourOnlyComplaints = (response.complaints || []).filter((complaint: any) => complaint.tour_id);
      setTourComplaints(tourOnlyComplaints);
    } catch (error: any) {
      console.error("Failed to fetch tour complaints:", error);
      toast.error(error?.message || "Failed to load tour complaints");
      setTourComplaints([]);
    } finally {
      setLoadingTourComplaints(false);
    }
  }

  async function fetchChats() {
    if (!selectedBusiness?.id) return;
    setLoadingChats(true);
    try {
      const data = await api.getMyChats({ businessId: selectedBusiness.id });
      const chatList = Array.isArray(data) ? data : [];

      // Remove duplicates based on chat.id
      const uniqueChats = chatList.filter((chat: any, index: number, self: any[]) =>
        index === self.findIndex((c: any) => c.id === chat.id)
      );

      console.log("[VendorDashboard] Chats fetched:", uniqueChats.length, "chats (after deduplication)");
      setVendorChats(uniqueChats);
      if (selectedChat) {
        const updated = uniqueChats.find((c: any) => c.id === selectedChat.id);
        if (updated) setSelectedChat(updated);
      }
    } catch (error) {
      console.error("Failed to load chats", error);
      toast.error("Failed to load messages");
      setVendorChats([]);
    } finally {
      setLoadingChats(false);
    }
  }

  async function fetchUserRequests() {
    if (!selectedBusiness) return;
    setLoadingRequests(true);
    try {
      const data = await api.getVendorRequests({
        businessId: selectedBusiness.id,
      });
      setUserRequests(data.data || []);
    } catch (error: any) {
      toast.error("Failed to load requests");
    } finally {
      setLoadingRequests(false);
    }
  }

  async function fetchBookings() {
    setLoadingBookings(true);
    try {
      let data;
      if (selectedBusiness) {
        data = await api.getVendorBookings({
          businessId: selectedBusiness.id,
        });
      } else {
        // Fetch all bookings for the vendor if no business is selected
        data = await api.getVendorBookings();
      }
      // Handle both array and object responses
      const bookings = Array.isArray(data)
        ? data
        : data?.bookings || data?.data || [];

      console.log(
        `[VendorDashboard] Fetched ${bookings.length} total bookings`
      );
      setVendorBookings(bookings);
      console.log("[VendorDashboard] Bookings:", bookings);
    } catch (error: any) {
      console.error("Failed to fetch bookings:", error);
      toast.error(error?.message || "Failed to load bookings");
      setVendorBookings([]);
    } finally {
      setLoadingBookings(false);
    }
  }

  async function fetchVendorBids() {
    if (!selectedBusiness) {
      setVendorBids([]);
      return;
    }

    setLoadingBids(true);
    try {
      const data = await api.getVendorBids({ businessId: selectedBusiness.id });
      setVendorBids(data.bids || data || []);
    } catch (error: any) {
      console.error("Failed to fetch bids:", error);
      toast.error(error?.message || "Failed to load bids");
      setVendorBids([]);
    } finally {
      setLoadingBids(false);
    }
  }

  async function handleAcceptBid(bidId: number) {
    try {
      const result = await api.acceptBid(bidId);
      toast.success("Bid accepted! Booking confirmed.");
      fetchVendorBids();
      fetchBookings(); // Refresh bookings to show the confirmed booking
    } catch (error: any) {
      console.error("Failed to accept bid:", error);
      toast.error(error?.message || "Failed to accept bid");
    }
  }

  async function handleCancelBid() {
    if (!selectedBidToCancel || !cancelReason.trim()) {
      toast.error("Please provide a cancel reason");
      return;
    }

    setCancellingBid(true);
    try {
      await api.cancelBid(selectedBidToCancel.id, cancelReason.trim());
      toast.success("Bid cancelled successfully. User can now select another bid.");
      setShowCancelBidModal(false);
      setSelectedBidToCancel(null);
      setCancelReason("");
      fetchVendorBids();
      fetchBookings(); // Refresh bookings
    } catch (error: any) {
      console.error("Failed to cancel bid:", error);
      toast.error(error?.message || "Failed to cancel bid");
    } finally {
      setCancellingBid(false);
    }
  }

  const handleDeleteChat = async (
    chatId: string | number,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this conversation?")) return;
    setDeletingChat(chatId);
    try {
      await api.deleteChat(chatId);
      toast.success("Conversation deleted");
      if (selectedChat?.id === chatId) setSelectedChat(null);
      fetchChats();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete chat");
    } finally {
      setDeletingChat(null);
    }
  };



  // Create Seat Booking Tour Listing




  const handleToggleStatus = async (
    listingId: string,
    currentStatus: boolean
  ) => {
    try {
      await api.toggleListingStatus(listingId, !currentStatus);
      toast.success(
        `Listing ${!currentStatus ? "activated" : "deactivated"} successfully`
      );
      fetchVendorListings();
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  // Tour specific state
  const [tourStartLocation, setTourStartLocation] = useState("");
  const [tourEndLocation, setTourEndLocation] = useState("");
  const [tourStartDate, setTourStartDate] = useState("");
  const [tourEndDate, setTourEndDate] = useState("");
  const [tourCapacity, setTourCapacity] = useState<number>(0);

  const handleOpenEditModal = async (listing: any) => {
    if (selectedBusiness?.is_blocked) {
      toast.error("Cannot edit listing. Your business has been blocked. Please contact admin to unblock.");
      return;
    }
    setEditingListing(listing);
    setTitle(listing.title);
    setType(listing.type);
    setPrice(listing.price);
    setPriceUnit(listing.price_unit || "night");
    setDescription(listing.description);
    setAddress(listing.location?.address || "");
    setCity(listing.location?.city || "");
    setCountry(listing.location?.country || "Sri Lanka");
    setAmenities(listing.amenities?.join(", ") || "");
    setCategoryId(listing.category_id?.toString() || "");
    setSubcategoryId(listing.subcategory_id?.toString() || "");

    // For tours, fetch tour data separately
    if (listing.type === "tour") {
      try {
        // Get tour data from tour table
        const tourData = await api.getTourByListingId(listing.id);
        if (tourData) {
          setTourStartLocation(tourData.from_location || "");
          setTourEndLocation(tourData.to_location || "");
          setTourStartDate(
            tourData.start_date
              ? new Date(tourData.start_date).toISOString().slice(0, 16)
              : ""
          );
          setTourEndDate(
            tourData.end_date
              ? new Date(tourData.end_date).toISOString().slice(0, 16)
              : ""
          );
          setTourCapacity(tourData.total_seats || 0);
        }
      } catch (error) {
        console.error("Failed to fetch tour data:", error);
        // Set defaults if tour data not found
        setTourStartLocation("");
        setTourEndLocation("");
        setTourStartDate("");
        setTourEndDate("");
        setTourCapacity(0);
      }
    } else {
      // Reset tour fields for non-tour listings
      setTourStartLocation("");
      setTourEndLocation("");
      setTourStartDate("");
      setTourEndDate("");
      setTourCapacity(0);
    }

    // Update subcategories list for the select
    if (listing.category_id) {
      setDashboardSubCategories(
        categories.filter((c) => c.parent_id === listing.category_id)
      );
    } else {
      setDashboardSubCategories([]);
    }

    setImageFiles([]); // Reset new files
    setShowEditModal(true);
  };

  const handleUpdateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingListing) return;
    if (selectedBusiness?.is_blocked) {
      toast.error("Cannot update listing. Your business has been blocked. Please contact admin to unblock.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("type", type);
      formData.append("price", price.toString());
      formData.append("currency", currency);
      // Ensure price_unit is sent with the actual selected value
      const priceUnitValue =
        priceUnit && priceUnit.trim() !== "" ? priceUnit : "night";
      console.log(
        "Update listing - Sending price_unit:",
        priceUnitValue,
        "from state:",
        priceUnit
      );
      formData.append("price_unit", priceUnitValue);

      // For tours, handle tour data separately
      if (type === "tour") {
        // Update the basic listing first (without tour fields)
        formData.append(
          "lat",
          editingListing.location?.coordinates?.lat?.toString() || "0"
        );
        formData.append(
          "lng",
          editingListing.location?.coordinates?.lng?.toString() || "0"
        );
        if (selectedBusiness)
          formData.append("business_id", selectedBusiness.id.toString());
        if (categoryId) formData.append("category_id", categoryId);
        if (subcategoryId) formData.append("subcategory_id", subcategoryId);

        // Append existing images
        editingListing.images.forEach((img: string) =>
          formData.append("existingImages", img)
        );
        // Append new images
        imageFiles.forEach((file) => formData.append("images", file));

        await api.updateVendorListing(editingListing.id, formData);

        // Now handle tour data separately
        try {
          // Update tour using FormData
          const tourFormData = new FormData();
          tourFormData.append("title", title);
          tourFormData.append("listing_id", editingListing.id.toString());
          tourFormData.append("from_location", tourStartLocation);
          tourFormData.append("to_location", tourEndLocation);
          tourFormData.append("description", description);
          tourFormData.append("price_per_seat", price.toString());
          tourFormData.append("start_date", tourStartDate);
          tourFormData.append("end_date", tourEndDate);
          tourFormData.append("total_seats", tourCapacity.toString());

          const result = await api.createTour(tourFormData);
          console.log("✅ Tour updated:", result.tour?.id);
        } catch (tourError: any) {
          console.error("Failed to update tour data:", tourError);
          toast.error("Listing updated but tour details failed to save");
        }

        setShowEditModal(false);
        setEditingListing(null);
        toast.success("Tour updated successfully!");
        fetchVendorListings();
        return;
      }

      // For non-tour listings, proceed normally
      formData.append(
        "lat",
        editingListing.location?.coordinates?.lat?.toString() || "0"
      );
      formData.append(
        "lng",
        editingListing.location?.coordinates?.lng?.toString() || "0"
      );
      if (amenities) formData.append("amenities", amenities);
      if (selectedBusiness)
        formData.append("business_id", selectedBusiness.id.toString());
      if (categoryId) formData.append("category_id", categoryId);
      if (subcategoryId) formData.append("subcategory_id", subcategoryId);

      // Append existing images
      editingListing.images.forEach((img: string) =>
        formData.append("existingImages", img)
      );

      // Append new images
      imageFiles.forEach((file) => formData.append("images", file));

      await api.updateVendorListing(editingListing.id, formData);
      setShowEditModal(false);
      setEditingListing(null);
      toast.success("Listing updated successfully!");
      fetchVendorListings();
    } catch (err: any) {
      setError(err.message || "Failed to update listing");
      toast.error(err.message || "Failed to update listing");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this listing? This action cannot be undone."
      )
    )
      return;
    try {
      await api.deleteVendorListing(listingId);
      toast.success("Listing deleted successfully");
      fetchVendorListings();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete listing");
    }
  };

  const handleOpenOfferModal = (request: any) => {
    setSelectedRequest(request);
    // Pre-fill with calculated total: unit_price × guests × duration_days
    const unitPrice = Number(request.price) || 0;
    const guests = Number(request.quantity) || 1;
    const daysCount =
      request.requested_start && request.requested_end
        ? Math.max(
          1,
          differenceInDays(
            new Date(request.requested_end),
            new Date(request.requested_start)
          ) + 1
        )
        : 1;
    const suggestedTotal = unitPrice * guests * daysCount;
    setOfferedPrice(suggestedTotal > 0 ? suggestedTotal : unitPrice);
    setOfferMessage(`Special rate for your stay at ${request.title}!`);
    setShowOfferModal(true);
  };

  const handleSendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) {
      toast.error("No request selected");
      return;
    }

    if (!offeredPrice || offeredPrice <= 0) {
      toast.error("Please enter a valid offer price");
      return;
    }

    setSubmitting(true);
    try {
      const offerData = {
        request_id: selectedRequest.id,
        offered_start: selectedRequest.requested_start,
        offered_end: selectedRequest.requested_end,
        offered_quantity: selectedRequest.quantity || 1,
        offered_price: Number(offeredPrice),
        offer_message: offerMessage || "",
      };

      console.log("Sending offer:", offerData);
      const response = await api.sendVendorOffer(offerData);
      console.log("Offer response:", response);

      toast.success("Offer sent successfully!");
      setShowOfferModal(false);
      setOfferMessage("");
      setOfferedPrice(0);
      fetchUserRequests();
    } catch (error: any) {
      console.error("Failed to send offer:", error);
      const errorMessage =
        error?.message || error?.error || "Failed to send offer";
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  async function fetchStaff() {
    if (!selectedBusiness) return;
    setLoadingStaff(true);
    try {
      const data = await api.getBusinessStaff(selectedBusiness.id);
      setBusinessStaff(data);
    } catch (error: any) {
      toast.error("Failed to load staff");
    } finally {
      setLoadingStaff(false);
    }
  }

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBusiness) return;
    try {
      await api.addBusinessStaff({
        businessId: selectedBusiness.id,
        email: newStaffEmail,
        role: newStaffRole,
      });
      toast.success("Staff member added successfully");
      setNewStaffEmail("");
      fetchStaff();
    } catch (error: any) {
      toast.error(error.message || "Failed to add staff");
    }
  };

  const handleRemoveStaff = async () => {
    if (!selectedBusiness || !staffToRemove) return;
    setRemovingStaffId(staffToRemove.id);
    try {
      await api.removeBusinessStaff(selectedBusiness.id, staffToRemove.id);
      toast.success("Staff member removed");
      setStaffToRemove(null);
      fetchStaff();
    } catch (error: any) {
      toast.error(error?.message || "Failed to remove staff");
    } finally {
      setRemovingStaffId(null);
    }
  };

  const chartData = [
    { name: "Aug", value: 8250 },
    { name: "Sep", value: 9800 },
    { name: "Oct", value: 11200 },
    { name: "Nov", value: 10500 },
    { name: "Dec", value: 14300 },
    { name: "Jan", value: 12850 },
  ];

  if (authLoading || loadingBusinesses) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!selectedBusiness) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 px-4 py-12">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-2 flex justify-between items-end">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight">
                Welcome to Vendor Portal
              </h1>
              <p className="text-muted-foreground text-lg">
                Select a business to manage or create a new one to get started.
              </p>
            </div>
            {(user?.role === "businessOwner" || user?.role === "admin") && (
              <Button
                onClick={() => setShowNewBusinessModal(true)}
                className="bg-blue-600 hover:bg-blue-700 shadow-lg mb-2"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add New Business
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {businesses.map((biz) => (
              <Card
                key={biz.id}
                className="group cursor-pointer border-2 hover:border-blue-500 transition-all hover:shadow-xl rounded-[2rem] overflow-hidden"
                onClick={() =>
                  router.push(`/vendordashboard?businessId=${biz.id}`)
                }
              >
                <CardHeader className="text-left bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 bg-blue-500/10 rounded-full blur-2xl" />
                  <div className="h-20 w-20 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg mb-6 group-hover:scale-105 transition-transform overflow-hidden border">
                    {biz.logo_url ? (
                      <img src={biz.logo_url} className="h-full w-full object-cover" alt={biz.name} />
                    ) : biz.type === "hotel" ? (
                      <MapPin className="h-8 w-8 text-blue-600" />
                    ) : biz.type === "vehicle" ? (
                      <TrendingUp className="h-8 w-8 text-blue-600" />
                    ) : (
                      <Settings className="h-8 w-8 text-blue-600" />
                    )}
                  </div>
                  <CardTitle className="text-2xl font-bold">
                    {biz.name}
                  </CardTitle>
                  <CardDescription className="capitalize font-medium text-blue-600">
                    {biz.type} · {biz.city}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-8 text-left">
                  <p className="text-muted-foreground line-clamp-2 mb-4">
                    {biz.description || "No description provided."}
                  </p>
                  <Button
                    variant="ghost"
                    className="p-0 group-hover:text-blue-600 font-bold"
                  >
                    Manage Business{" "}
                    <Send className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            ))}

            {(user?.role === "businessOwner" || user?.role === "admin") && (
              <Card
                className="group cursor-pointer border-2 border-dashed hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-all rounded-[2rem] flex flex-col items-center justify-center p-12 text-center"
                onClick={() => setShowNewBusinessModal(true)}
              >
                <div className="h-16 w-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Plus className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold">Register Business</h3>
                <p className="text-muted-foreground mt-2">
                  Add a new hotel, vehicle service, or boat business to your
                  portfolio.
                </p>
              </Card>
            )}
          </div>
        </div>

        <Dialog
          open={showNewBusinessModal}
          onOpenChange={setShowNewBusinessModal}
        >
          <DialogContent className="max-w-xl rounded-[2.5rem]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">
                Register New Business
              </DialogTitle>
              <DialogDescription>
                Enter the details of your service entity.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSubmitting(true);
                try {
                  await api.createBusiness(newBusinessData);
                  toast.success("Business registered successfully!");
                  setShowNewBusinessModal(false);
                  setNewBusinessData({
                    name: "",
                    type: "hotel",
                    description: "",
                    address: "",
                    city: "",
                    country: "Sri Lanka",
                    email: "",
                    phone: "",
                    nic_url: "",
                    registration_doc_url: "",
                  });
                  fetchBusinesses();
                } catch (err: any) {
                  toast.error(err.message);
                } finally {
                  setSubmitting(false);
                }
              }}
              className="space-y-4 mt-4"
            >
              <div className="space-y-2">
                <Label>Business Name</Label>
                <Input
                  required
                  value={newBusinessData.name}
                  onChange={(e) =>
                    setNewBusinessData({
                      ...newBusinessData,
                      name: e.target.value,
                    })
                  }
                  placeholder="e.g. Blue Water Resort"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <select
                    className="w-full h-10 px-3 border-2 rounded-xl text-sm"
                    value={newBusinessData.type}
                    onChange={(e) =>
                      setNewBusinessData({
                        ...newBusinessData,
                        type: e.target.value,
                      })
                    }
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                    {categories.length === 0 && (
                      <>
                        <option value="hotel">Hotel</option>
                        <option value="vehicle">Vehicle Service</option>
                        <option value="boat">Boat Service</option>
                        <option value="restaurant">Restaurant</option>
                      </>
                    )}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input
                    type="email"
                    required
                    value={newBusinessData.email}
                    onChange={(e) =>
                      setNewBusinessData({
                        ...newBusinessData,
                        email: e.target.value,
                      })
                    }
                    placeholder="contact@resort.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input
                    required
                    value={newBusinessData.phone}
                    onChange={(e) =>
                      setNewBusinessData({
                        ...newBusinessData,
                        phone: e.target.value,
                      })
                    }
                    placeholder="+94 77..."
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input
                    required
                    value={newBusinessData.city}
                    onChange={(e) =>
                      setNewBusinessData({
                        ...newBusinessData,
                        city: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Full Address</Label>
                  <Input
                    required
                    value={newBusinessData.address}
                    onChange={(e) =>
                      setNewBusinessData({
                        ...newBusinessData,
                        address: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={newBusinessData.description}
                  onChange={(e) =>
                    setNewBusinessData({
                      ...newBusinessData,
                      description: e.target.value,
                    })
                  }
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>National Identity Card (NIC) Document Link/URL</Label>
                <Input
                  required
                  placeholder="e.g. https://example.com/my-nic.jpg"
                  value={newBusinessData.nic_url}
                  onChange={(e) =>
                    setNewBusinessData({
                      ...newBusinessData,
                      nic_url: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Business Registration Document Link/URL (Optional)</Label>
                <Input
                  placeholder="e.g. https://example.com/business-registration.pdf"
                  value={newBusinessData.registration_doc_url}
                  onChange={(e) =>
                    setNewBusinessData({
                      ...newBusinessData,
                      registration_doc_url: e.target.value,
                    })
                  }
                />
              </div>
              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-xl bg-blue-600"
              >
                {submitting ? (
                  <Loader2 className="animate-spin h-5 w-5" />
                ) : (
                  "Register Business"
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-12 py-10">
        <div className="mb-10 overflow-hidden rounded-[2.5rem] bg-white dark:bg-gray-900 shadow-xl border-none relative group/header">
          {/* Enhanced Cover Image Section */}
          <div className="relative h-48 md:h-64 overflow-hidden">
            <img
              src={selectedBusiness.cover_image_url || "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=2070"}
              alt="Cover"
              className="w-full h-full object-cover group-hover/header:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-gray-950/20 to-transparent" />

            {/* Branding Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className="p-1.5 bg-white/20 backdrop-blur-md rounded-[2rem] border border-white/30 shadow-2xl relative">
                  <div className="h-24 w-24 md:h-32 md:w-32 rounded-[1.75rem] overflow-hidden border-2 border-white bg-white">
                    {selectedBusiness.logo_url ? (
                      <img
                        src={selectedBusiness.logo_url}
                        className="h-full w-full object-cover"
                        alt="Logo"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-blue-50">
                        <Building2 className="h-10 w-10 text-blue-400" />
                      </div>
                    )}
                  </div>
                  <div className={`absolute -bottom-1 -right-1 h-6 w-6 rounded-full border-4 border-white dark:border-gray-950 ${selectedBusiness.is_approved ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`} title={selectedBusiness.is_approved ? "Approved & Active" : "Pending Approval"} />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight drop-shadow-sm">
                      {selectedBusiness.name}
                    </h1>
                    <BusinessBadge badgeType={selectedBusiness.badge} className="h-7 px-4 text-sm font-bold shadow-lg" />
                    {selectedBusiness.is_approved ? (
                      <Badge className="bg-emerald-600 text-white border-none font-semibold h-7 px-3 text-xs flex items-center justify-center rounded-full shadow-lg">Approved</Badge>
                    ) : (
                      <Badge className="bg-amber-500 text-white border-none font-semibold h-7 px-3 text-xs flex items-center justify-center rounded-full shadow-lg animate-pulse">Pending Admin Approval</Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-gray-200">
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                      <MapPin className="h-3.5 w-3.5" />
                      {selectedBusiness.city}, {selectedBusiness.country}
                    </div>
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                      <Tag className="h-3.5 w-3.5" />
                      {selectedBusiness.type}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {selectedBusiness.slug && (
                  <Link href={`/${selectedBusiness.slug}`} target="_blank">
                    <Button
                      variant="ghost"
                      className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm border border-white/20 rounded-2xl font-bold h-12 px-6"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Website
                    </Button>
                  </Link>
                )}
                {businesses.length > 1 && (
                  <Button
                    variant="ghost"
                    onClick={() => router.push("/vendordashboard")}
                    className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm border border-white/20 rounded-2xl font-bold h-12 px-6"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Switch Business
                  </Button>
                )}
                {selectedBusiness.user_role !== "owner" && (
                  <Badge className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border-blue-500/30 py-2 px-4 rounded-xl font-bold">
                    <User className="h-4 w-4 mr-2" />
                    Staff Access
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {selectedBusiness.is_blocked && (
            <div className="mx-8 mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-red-500" />
                <div>
                  <p className="font-black text-red-500 uppercase text-xs tracking-widest">Business Blocked</p>
                  <p className="text-red-900/80 dark:text-red-200/80 text-sm font-medium">Please contact administration to resolve this status.</p>
                </div>
              </div>
            </div>
          )}

          {!selectedBusiness.is_approved && !selectedBusiness.is_blocked && (
            <div className="mx-8 mb-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl animate-pulse">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-amber-500" />
                <div>
                  <p className="font-black text-amber-600 uppercase text-xs tracking-widest">Account Under Review</p>
                  <p className="text-amber-900/80 dark:text-amber-200/80 text-sm font-medium">Your business account is under review by the administrator. Listing and tour creation will be enabled once approved.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex flex-col lg:flex-row gap-8 lg:gap-12"
        >
          {/* Vertical sidebar - left side */}
          <aside className="w-full lg:w-56 xl:w-60 shrink-0 lg:border-r lg:border-border bg-card lg:rounded-r-xl p-2 lg:py-4">
            <TabsList className="flex flex-row lg:flex-col h-auto flex-wrap lg:flex-nowrap bg-transparent p-0 gap-1 w-full">
              <TabsTrigger
                value="overview"
                className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 lg:px-3 lg:py-2.5"
              >
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="listings"
                className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 lg:px-3 lg:py-2.5"
              >
                Listings
              </TabsTrigger>
              {!TOUR_SEAT_BOOKING_DISABLED && (
                <TabsTrigger
                  value="tours"
                  className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 lg:px-3 lg:py-2.5"
                >
                  Tours
                </TabsTrigger>
              )}
              <TabsTrigger
                value="offers"
                className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 relative lg:px-3 lg:py-2.5"
              >
                <span className="truncate">Offers</span>
                {unreadCounts.offers > 0 && (
                  <Badge
                    variant="destructive"
                    className="ml-1.5 lg:ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs shrink-0"
                  >
                    {unreadCounts.offers > 99 ? "99+" : unreadCounts.offers}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="bookings"
                className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 relative lg:px-3 lg:py-2.5"
              >
                <span className="truncate">Bookings</span>
                {unreadCounts.bookings > 0 && (
                  <Badge
                    variant="destructive"
                    className="ml-1.5 lg:ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs shrink-0"
                  >
                    {unreadCounts.bookings > 99 ? "99+" : unreadCounts.bookings}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="bids"
                className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 lg:px-3 lg:py-2.5"
              >
                My Bids
              </TabsTrigger>
              <TabsTrigger
                value="messages"
                className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 relative lg:px-3 lg:py-2.5"
              >
                <span className="truncate">Messages</span>
                {unreadCounts.messages > 0 && (
                  <Badge
                    variant="destructive"
                    className="ml-1.5 lg:ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs shrink-0"
                  >
                    {unreadCounts.messages > 99 ? "99+" : unreadCounts.messages}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="reviews-complaints"
                className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 relative lg:px-3 lg:py-2.5"
              >
                <span className="truncate">Reviews & Complaints</span>
                {unreadCounts.reviews > 0 && (
                  <Badge
                    variant="destructive"
                    className="ml-1.5 lg:ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs shrink-0"
                  >
                    {unreadCounts.reviews > 99 ? "99+" : unreadCounts.reviews}
                  </Badge>
                )}
              </TabsTrigger>

              {selectedBusiness?.user_role === "owner" && (
                <>
                  <TabsTrigger
                    value="payouts"
                    className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 lg:px-3 lg:py-2.5"
                  >
                    Payouts
                  </TabsTrigger>
                  <TabsTrigger
                    value="staff"
                    className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 lg:px-3 lg:py-2.5"
                  >
                    Staff
                  </TabsTrigger>
                  <TabsTrigger
                    value="settings"
                    className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 lg:px-3 lg:py-2.5"
                  >
                    Settings
                  </TabsTrigger>
                </>
              )}
            </TabsList>
          </aside>

          {/* Main content area */}
          <div className="flex-1 min-w-0 space-y-6">
            <TabsContent value="overview" className="space-y-6 mt-0">
              {!selectedBusiness ? (
                <Card className="border-dashed border-2 bg-muted/20">
                  <CardContent className="p-12 text-center">
                    <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                    <p className="text-lg font-medium">Select a Business</p>
                    <p className="text-muted-foreground text-sm">
                      Please select a business from the dropdown above to view the overview.
                    </p>
                  </CardContent>
                </Card>
              ) : (loadingBookings || loadingListings || loadingTours) ? (
                <div className="flex justify-center items-center py-12">
                  <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-sm text-muted-foreground">Loading business data...</p>
                  </div>
                </div>
              ) : (
                <>
                  {(!selectedBusiness.logo_url || !selectedBusiness.cover_image_url) && (
                    <Card className="border-orange-200 bg-orange-50/50 dark:bg-orange-900/10 mb-6">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-full">
                            <AlertCircle className="h-5 w-5 text-orange-600" />
                          </div>
                          <div>
                            <p className="font-bold text-orange-800 dark:text-orange-300">Complete Your Profile</p>
                            <p className="text-sm text-orange-700/80 dark:text-orange-400/80">
                              Please upload your business logo and cover image in the **Settings** tab to improve your business presence.
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-orange-200 hover:bg-orange-100 text-orange-700"
                          onClick={() => setActiveTab('settings')}
                        >
                          Go to Settings
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                  {/* Key Metrics Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {(() => {
                      // Calculate real metrics from actual data
                      const totalBookings = vendorBookings.length;
                      const confirmedBookings = vendorBookings.filter((b: any) => b.status === 'confirmed').length;
                      const activeBookings = vendorBookings.filter(
                        (b: any) => b.status !== 'cancelled' && b.status !== 'appealed'
                      );
                      const totalRevenue = activeBookings
                        .filter((b: any) => b.payment_status === 'paid')
                        .reduce((sum: number, b: any) => sum + (Number(b.total_price) || 0), 0);
                      const pendingRevenue = activeBookings
                        .filter((b: any) => b.payment_status === 'unpaid')
                        .reduce((sum: number, b: any) => sum + (Number(b.total_price) || 0), 0);
                      const totalListings = listings.length;
                      const activeListings = listings.filter((l: any) => l.is_active).length;
                      const totalTours = tours.length;
                      const totalSeatBookings = vendorBookings.filter((b: any) => b.booking_type === 'schedule_tour').length;
                      const totalSeatsBooked = vendorBookings
                        .filter((b: any) => b.booking_type === 'schedule_tour')
                        .reduce((sum: number, b: any) => sum + (b.seats_booked || b.quantity || 1), 0);

                      return [
                        {
                          title: "Total Revenue",
                          val: formatPrice(Number.isFinite(totalRevenue) ? totalRevenue : 0),
                          icon: DollarSign,
                          sub: `${formatPrice(Number.isFinite(pendingRevenue) ? pendingRevenue : 0)} pending`,
                          color: "text-emerald-600",
                          bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
                          iconColor: "text-emerald-600",
                        },
                        {
                          title: "Total Bookings",
                          val: totalBookings.toString(),
                          icon: TrendingUp,
                          sub: `${confirmedBookings} confirmed`,
                          color: "text-blue-600",
                          bgColor: "bg-blue-50 dark:bg-blue-900/20",
                          iconColor: "text-blue-600",
                        },
                        {
                          title: "Active Listings",
                          val: `${activeListings}/${totalListings}`,
                          icon: MapPin,
                          sub: `${totalListings} total listings`,
                          color: "text-purple-600",
                          bgColor: "bg-purple-50 dark:bg-purple-900/20",
                          iconColor: "text-purple-600",
                        },
                        {
                          title: "Tour Bookings",
                          val: totalSeatBookings.toString(),
                          icon: Users,
                          sub: `${totalSeatsBooked} seats booked`,
                          color: "text-teal-600",
                          bgColor: "bg-teal-50 dark:bg-teal-900/20",
                          iconColor: "text-teal-600",
                        },
                      ].map((stat, i) => (
                        <Card
                          key={i}
                          className="border-none shadow-sm hover:shadow-md transition-all overflow-hidden"
                        >
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                                <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
                              </div>
                              <Badge variant="secondary" className="text-xs">
                                {selectedBusiness.name}
                              </Badge>
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm font-medium text-muted-foreground">
                                {stat.title}
                              </p>
                              <p className={`text-3xl font-bold ${stat.color}`}>
                                {stat.val}
                              </p>
                              <p className="text-xs text-muted-foreground mt-2">
                                {stat.sub}
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      ));
                    })()}
                  </div>

                  {/* Business Insights Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Recent Activity */}
                    <Card className="border-none shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
                        <CardDescription>Latest bookings and updates</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {vendorBookings.slice(0, 5).length > 0 ? (
                          vendorBookings.slice(0, 5).map((booking: any, idx: number) => {
                            const isTourRequest = booking.booking_type === 'tour_request';
                            return (
                              <div key={booking.id || idx} className="flex items-start gap-3 pb-3 border-b last:border-0">
                                <div className={`p-2 rounded-lg ${isTourRequest ? 'bg-green-50 dark:bg-green-900/20' : 'bg-blue-50 dark:bg-blue-900/20'}`}>
                                  {isTourRequest ? (
                                    <PartyPopper className="h-4 w-4 text-green-600" />
                                  ) : (
                                    <Calendar className="h-4 w-4 text-blue-600" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  {isTourRequest && (
                                    <div className="flex items-center gap-1 mb-1">
                                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                                      <p className="text-xs font-bold text-green-600">Congratulations! Your bid was selected!</p>
                                    </div>
                                  )}
                                  <p className="text-sm font-medium truncate">
                                    {booking.user_name || 'Guest'} {isTourRequest ? 'selected your bid' : 'booked'}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {booking.listing_title || booking.tour_request_title || 'Tour'} • {formatPrice(booking.total_price || 0)}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {format(new Date(booking.created_at), "MMM dd, yyyy 'at' h:mm a")}
                                  </p>
                                </div>
                                <Badge
                                  variant={booking.status === 'confirmed' ? 'default' : 'secondary'}
                                  className={`text-xs ${isTourRequest ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : ''}`}
                                >
                                  {booking.status || 'pending'}
                                </Badge>
                              </div>
                            )
                          })
                        ) : (
                          <div className="text-center py-8 text-muted-foreground text-sm">
                            <Calendar className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            <p>No recent activity</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Business Performance */}
                    <Card className="border-none shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-lg font-semibold">Performance Summary</CardTitle>
                        <CardDescription>Key performance indicators</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {(() => {
                          const totalBookings = vendorBookings.length;
                          const paidBookings = vendorBookings.filter((b: any) => b.payment_status === 'paid').length;
                          const paymentRate = totalBookings > 0 ? Math.round((paidBookings / totalBookings) * 100) : 0;
                          const totalRev = vendorBookings.reduce((sum: number, b: any) => sum + (Number(b.total_price) || 0), 0);
                          const avgBookingValue = totalBookings > 0 && Number.isFinite(totalRev)
                            ? totalRev / totalBookings
                            : 0;

                          return (
                            <>
                              <div>
                                <div className="flex justify-between text-sm mb-2 font-medium">
                                  <span>Payment Rate</span>
                                  <span>{paymentRate}%</span>
                                </div>
                                <Progress value={paymentRate} className="h-2" />
                                <p className="text-xs text-muted-foreground mt-1">
                                  {paidBookings} of {totalBookings} bookings paid
                                </p>
                              </div>
                              <div>
                                <div className="flex justify-between text-sm mb-2 font-medium">
                                  <span>Active Listings</span>
                                  <span>{listings.filter((l: any) => l.is_active).length}/{listings.length}</span>
                                </div>
                                <Progress
                                  value={listings.length > 0 ? (listings.filter((l: any) => l.is_active).length / listings.length) * 100 : 0}
                                  className="h-2"
                                />
                              </div>
                              <div className="pt-4 border-t">
                                <div className="flex justify-between items-center">
                                  <span className="text-sm font-medium">Avg. Booking Value</span>
                                  <span className="text-lg font-bold text-emerald-600">
                                    {formatPrice(avgBookingValue)}
                                  </span>
                                </div>
                              </div>
                            </>
                          );
                        })()}
                      </CardContent>
                    </Card>

                    {/* Quick Actions */}
                    <Card className="border-none shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
                        <CardDescription>Common tasks and shortcuts</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Button
                          onClick={() => {
                            if (selectedBusiness.is_blocked) {
                              toast.error("Cannot add listing. Your business has been blocked. Please contact admin to unblock.");
                              return;
                            }
                            if (!selectedBusiness.is_approved) {
                              toast.error("Cannot add listing. Your business is pending admin approval. Please wait until admin approves your business.");
                              return;
                            }
                            // Navigate to new add listing page
                            router.push(`/vendordashboard/add-listing?businessId=${selectedBusiness.id}`);
                          }}
                          className="w-full justify-start bg-blue-600 hover:bg-blue-700"
                          variant="default"
                          disabled={selectedBusiness.is_blocked || !selectedBusiness.is_approved}
                          title={selectedBusiness.is_blocked ? "Business is blocked. Contact admin to unblock." : !selectedBusiness.is_approved ? "Business is pending admin approval." : ""}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add New Listing
                        </Button>
                        <Button
                          onClick={() => {
                            setActiveTab("tours");
                            router.push(`/vendordashboard?businessId=${selectedBusiness.id}&tab=tours`);
                          }}
                          className="w-full justify-start"
                          variant="outline"
                        >
                          <Navigation className="h-4 w-4 mr-2" />
                          Manage Tours
                        </Button>
                        <Button
                          onClick={() => {
                            setActiveTab("bookings");
                            router.push(`/vendordashboard?businessId=${selectedBusiness.id}&tab=bookings`);
                          }}
                          className="w-full justify-start"
                          variant="outline"
                        >
                          <Calendar className="h-4 w-4 mr-2" />
                          View All Bookings
                        </Button>
                        <Button
                          onClick={() => {
                            setActiveTab("messages");
                            router.push(`/vendordashboard?businessId=${selectedBusiness.id}&tab=messages`);
                          }}
                          className="w-full justify-start"
                          variant="outline"
                        >
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Check Messages
                        </Button>
                        {selectedBusiness.user_role === "owner" && (
                          <Button
                            onClick={() => {
                              setActiveTab("settings");
                              router.push(`/vendordashboard?businessId=${selectedBusiness.id}&tab=settings`);
                            }}
                            className="w-full justify-start"
                            variant="outline"
                          >
                            <Settings className="h-4 w-4 mr-2" />
                            Business Settings
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Business Stats Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="border-none shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-lg font-semibold">Business Overview</CardTitle>
                        <CardDescription>Complete business statistics</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <MapPin className="h-5 w-5 text-blue-600" />
                              <div>
                                <p className="text-sm font-medium">Listings</p>
                                <p className="text-xs text-muted-foreground">Total active listings</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold">{listings.filter((l: any) => l.is_active).length}</p>
                              <p className="text-xs text-muted-foreground">of {listings.length} total</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <Navigation className="h-5 w-5 text-teal-600" />
                              <div>
                                <p className="text-sm font-medium">Tours</p>
                                <p className="text-xs text-muted-foreground">Available tour packages</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold">{tours.length}</p>
                              <p className="text-xs text-muted-foreground">active tours</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-none shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-lg font-semibold">Revenue Breakdown</CardTitle>
                        <CardDescription>Financial overview</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                            <div>
                              <p className="text-sm font-medium text-emerald-900 dark:text-emerald-100">Paid Revenue</p>
                              <p className="text-xs text-emerald-700 dark:text-emerald-300">Confirmed payments</p>
                            </div>
                            <p className="text-2xl font-bold text-emerald-600">
                              {formatPrice(
                                (() => {
                                  const n = vendorBookings
                                    .filter((b: any) => b.status !== 'cancelled' && b.status !== 'appealed' && b.payment_status === 'paid')
                                    .reduce((sum: number, b: any) => sum + (Number(b.total_price) || 0), 0);
                                  return Number.isFinite(n) ? n : 0;
                                })()
                              )}
                            </p>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
                            <div>
                              <p className="text-sm font-medium text-orange-900 dark:text-orange-100">Pending Revenue</p>
                              <p className="text-xs text-orange-700 dark:text-orange-300">Awaiting payment</p>
                            </div>
                            <p className="text-2xl font-bold text-orange-600">
                              {formatPrice(
                                (() => {
                                  const n = vendorBookings
                                    .filter((b: any) => b.status !== 'cancelled' && b.status !== 'appealed' && b.payment_status === 'unpaid')
                                    .reduce((sum: number, b: any) => sum + (Number(b.total_price) || 0), 0);
                                  return Number.isFinite(n) ? n : 0;
                                })()
                              )}
                            </p>
                          </div>
                          <div className="pt-4 border-t">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">Total Revenue</span>
                              <span className="text-xl font-bold">
                                {formatPrice(
                                  (() => {
                                    const n = vendorBookings
                                      .filter((b: any) => b.status !== 'cancelled' && b.status !== 'appealed')
                                      .reduce((sum: number, b: any) => sum + (Number(b.total_price) || 0), 0);
                                    return Number.isFinite(n) ? n : 0;
                                  })()
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Badge & Commission Status (Incentive) */}
                  <Card className="border-blue-100 bg-blue-50/30 dark:bg-blue-900/10">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <Award className="h-5 w-5 text-blue-600" />
                        <CardTitle className="text-lg font-semibold">Vendor Badge Status</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="flex-shrink-0 flex flex-col items-center gap-2">
                          <BusinessBadge badgeType={selectedBusiness.badge || 'none'} className="h-8 px-4 text-xs" />
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Current Status</p>
                        </div>
                        <div className="flex-1">
                          {selectedBusiness.badge === 'verified' ? (
                            <div className="space-y-2">
                              <p className="text-sm font-medium">You have the <span className="text-emerald-600 font-bold italic">Verified</span> badge!</p>
                              <p className="text-xs text-muted-foreground">
                                This badge is displayed on all your listings and helps build trust with customers.
                                To maintain this badge, ensure all commissions are paid on time and your business remains in good standing.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <p className="text-sm font-medium">Grow your business with a <span className="text-blue-600 font-bold italic">Verified</span> badge!</p>
                              <p className="text-xs text-muted-foreground">
                                Verified vendors see up to 30% more bookings. To earn your badge, ensure all outstanding commissions are settled and complete your business profile.
                              </p>
                              <Button
                                variant="link"
                                className="p-0 h-auto text-blue-600 text-xs font-bold"
                                onClick={() => setActiveTab('payouts')}
                              >
                                Check Commission Status →
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>

            <TabsContent value="listings" className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Your Listings</h2>
                  <p className="text-sm text-muted-foreground">
                    {listings.length} items managed
                  </p>
                </div>
                <Button
                  onClick={() => {
                    if (selectedBusiness.is_blocked) {
                      toast.error("Cannot add listing. Your business has been blocked. Please contact admin to unblock.");
                      return;
                    }
                    if (!selectedBusiness.is_approved) {
                      toast.error("Cannot add listing. Your business is pending admin approval. Please wait until admin approves your business.");
                      return;
                    }
                    // Navigate to new add listing page
                    router.push(`/vendordashboard/add-listing?businessId=${selectedBusiness.id}`);
                  }}
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={selectedBusiness.is_blocked || !selectedBusiness.is_approved}
                  title={selectedBusiness.is_blocked ? "Business is blocked. Contact admin to unblock." : !selectedBusiness.is_approved ? "Business is pending admin approval." : ""}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Listing
                </Button>
              </div>
              {loadingListings ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : listings.length === 0 ? (
                <Card className="border-dashed border-2 bg-muted/20">
                  <CardContent className="p-12 text-center">
                    <Plus className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                    <p className="text-lg font-medium">No listings found</p>
                    <p className="text-muted-foreground text-sm">
                      Create your first listing to start reaching customers.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {listings.map((listing) => (
                    <Card
                      key={listing.id}
                      className={`overflow-hidden border-none shadow-sm hover:shadow-lg transition-all ${!listing.is_active ? "opacity-75 grayscale-[0.2]" : ""
                        }`}
                    >
                      <div className="relative h-48 group">
                        {listing.images && listing.images[0] ? (
                          <img
                            src={listing.images[0]}
                            alt={listing.title}
                            className="w-full h-full object-cover transition-transform group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-muted">
                            <Plus className="h-8 w-8 text-muted-foreground opacity-20" />
                          </div>
                        )}
                        <div className="absolute top-3 right-3 flex gap-2">
                          <Badge
                            className={`${listing.is_active
                              ? "bg-emerald-500 hover:bg-emerald-600"
                              : "bg-gray-500 hover:bg-gray-600"
                              } text-white border-0 shadow-sm`}
                          >
                            {listing.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <Badge
                          variant="secondary"
                          className="absolute top-3 left-3 capitalize backdrop-blur-sm bg-white/80 dark:bg-black/80"
                        >
                          {listing.type}
                        </Badge>
                      </div>
                      <CardContent className="p-5">
                        <h3 className="font-bold text-lg truncate leading-tight mb-1">
                          {listing.title}
                        </h3>
                        <div className="flex items-center text-xs text-muted-foreground mb-4">
                          <MapPin className="h-3 w-3 mr-1" />
                          {listing.location?.city}, {listing.location?.country}
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground uppercase font-bold">
                              Status Controls
                            </span>
                            <button
                              onClick={() =>
                                handleToggleStatus(
                                  listing.id,
                                  !!listing.is_active
                                )
                              }
                              className={`flex items-center gap-2 mt-1 px-3 py-1 rounded-full text-xs font-bold transition-colors ${listing.is_active
                                ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                : "bg-orange-50 text-orange-600 hover:bg-orange-100"
                                }`}
                            >
                              <div
                                className={`h-1.5 w-1.5 rounded-full ${listing.is_active
                                  ? "bg-emerald-500"
                                  : "bg-orange-500"
                                  }`}
                              />
                              {listing.is_active ? "Deactivate" : "Activate"}
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-black text-blue-600">
                              {formatPrice(listing.price)}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              /{" "}
                              {listing.price_unit === "two_portion"
                                ? "two portions"
                                : listing.price_unit || "night"}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-4">
                          <Button
                            variant="outline"
                            size="sm"
                            className="rounded-lg h-9"
                            onClick={() => handleOpenEditModal(listing)}
                            disabled={selectedBusiness?.is_blocked}
                            title={selectedBusiness?.is_blocked ? "Business is blocked. Contact admin to unblock." : ""}
                          >
                            <Edit className="h-3 w-3 mr-2" /> Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="rounded-lg h-9 text-red-600 hover:bg-red-50 hover:text-red-700"
                            onClick={() => handleDeleteListing(listing.id)}
                          >
                            <Trash2 className="h-3 w-3 mr-2" /> Delete
                          </Button>
                        </div>
                        <div className="mt-2 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-full text-xs h-8"
                            asChild
                          >
                            <Link href={`/singleProduct/${listing.id}`}>
                              <Eye className="h-3 w-3 mr-1" /> View Listing
                            </Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="tours" className="space-y-6">
              {!selectedBusiness ? (
                <Card className="border-dashed border-2 bg-muted/20">
                  <CardContent className="p-12 text-center">
                    <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                    <p className="text-lg font-medium">Select a Business</p>
                    <p className="text-muted-foreground text-sm">
                      Please select a business from the dropdown above to view and
                      manage tours.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                /* Sub-tabs for Tours */
                <Tabs value={tourReviewsTab} onValueChange={setTourReviewsTab} className="space-y-6">
                  <TabsList className="bg-white dark:bg-gray-900 border p-1 rounded-xl h-auto">
                    <TabsTrigger
                      value="tour-list"
                      className="rounded-lg data-[state=active]:bg-teal-50 data-[state=active]:text-teal-600"
                    >
                      My Tours
                      <Badge
                        variant="secondary"
                        className="ml-2 bg-teal-100 text-teal-700"
                      >
                        {tours.length}
                      </Badge>
                    </TabsTrigger>
                    <TabsTrigger
                      value="tour-bookings"
                      className="rounded-lg data-[state=active]:bg-teal-50 data-[state=active]:text-teal-600"
                    >
                      Seat Bookings
                      <Badge
                        variant="secondary"
                        className="ml-2 bg-teal-100 text-teal-700"
                      >
                        {
                          vendorBookings.filter(
                            (b: any) =>
                              b.booking_type === "schedule_tour" ||
                              (b.booking_type === "tour" &&
                                b.tour_schedule_id &&
                                b.seats_booked)
                          ).length
                        }
                      </Badge>
                    </TabsTrigger>
                    <TabsTrigger
                      value="tour-reviews-complaints"
                      className="rounded-lg data-[state=active]:bg-teal-50 data-[state=active]:text-teal-600"
                    >
                      Reviews & Complaints
                      <Badge
                        variant="secondary"
                        className="ml-2 bg-teal-100 text-teal-700"
                      >
                        {tourReviews.length + tourComplaints.length}
                      </Badge>
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="tour-list" className="space-y-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h2 className="text-2xl font-bold">Your Tours</h2>
                        <p className="text-sm text-muted-foreground">
                          {tours.length} tours managed for {selectedBusiness.name}
                        </p>
                      </div>
                      <Button
                        onClick={() => {
                          if (selectedBusiness?.is_blocked) {
                            toast.error("Cannot create tour. Your business has been blocked. Please contact admin to unblock.");
                            return;
                          }
                          if (!selectedBusiness?.is_approved) {
                            toast.error("Cannot create tour. Your business is pending admin approval. Please wait until admin approves your business.");
                            return;
                          }
                          setShowCreateTourModal(true);
                        }}
                        className="bg-teal-600 hover:bg-teal-700"
                        disabled={selectedBusiness?.is_blocked || !selectedBusiness?.is_approved}
                        title={selectedBusiness?.is_blocked ? "Business is blocked. Contact admin to unblock." : !selectedBusiness?.is_approved ? "Business is pending admin approval." : ""}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add New Tour
                      </Button>
                    </div>
                    {loadingTours ? (
                      <div className="flex justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      </div>
                    ) : tours.length === 0 ? (
                      <Card className="border-dashed border-2 bg-muted/20">
                        <CardContent className="p-12 text-center">
                          <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                          <p className="text-lg font-medium">No tours found</p>
                          <p className="text-muted-foreground text-sm">
                            Create your first tour package to start booking
                            passengers.
                          </p>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tours.map((tour) => {
                          const schedules = tour.schedules || [];
                          const nextSchedule =
                            schedules.find((s: any) => s.status === "active") ||
                            schedules[0];
                          const availableSeats = nextSchedule
                            ? nextSchedule.total_seats - nextSchedule.booked_seats
                            : 0;
                          return (
                            <Card
                              key={tour.id}
                              className="overflow-hidden border-none shadow-sm hover:shadow-lg transition-all"
                            >
                              <div className="relative h-48 group">
                                {tour.images && tour.images[0] ? (
                                  <img
                                    src={tour.images[0]}
                                    alt={tour.title}
                                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-muted">
                                    <Plus className="h-8 w-8 text-muted-foreground opacity-20" />
                                  </div>
                                )}
                                {/* Tours are always considered active for now */}
                                <Badge
                                  variant="secondary"
                                  className="absolute top-3 left-3 capitalize backdrop-blur-sm bg-white/80 dark:bg-black/80"
                                >
                                  Tour
                                </Badge>
                              </div>
                              <CardContent className="p-5">
                                <h3 className="font-bold text-lg truncate leading-tight mb-1">
                                  {tour.title || "Untitled tour"}
                                </h3>
                                <div className="flex items-center text-xs text-muted-foreground mb-2">
                                  <MapPin className="h-3 w-3 mr-1" />
                                  {tour.from_location} → {tour.to_location}
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t">
                                  <div>
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold">
                                      Next schedule
                                    </p>
                                    {nextSchedule ? (
                                      <p className="text-xs font-semibold">
                                        {format(
                                          new Date(nextSchedule.start_date),
                                          "MMM dd"
                                        )}{" "}
                                        -{" "}
                                        {format(
                                          new Date(nextSchedule.end_date),
                                          "MMM dd, yyyy"
                                        )}
                                      </p>
                                    ) : (
                                      <p className="text-xs text-muted-foreground">
                                        No schedules
                                      </p>
                                    )}
                                  </div>
                                  <div className="text-right">
                                    <p className="text-xl font-black text-blue-600">
                                      {formatPrice(tour.price_per_seat || 0)}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground">
                                      / seat {tour.currency || "USD"}
                                    </p>
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2 mt-4">
                                  <Badge
                                    variant="secondary"
                                    className="w-full justify-center"
                                  >
                                    Seats: {availableSeats} /{" "}
                                    {nextSchedule?.total_seats || 0}
                                  </Badge>
                                  <Badge className="w-full justify-center">
                                    {schedules.length} schedule(s)
                                  </Badge>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2 mt-4 pt-4 border-t">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-1"
                                    onClick={() => {
                                      window.open(
                                        `/single-tour/${tour.id}`,
                                        "_blank"
                                      );
                                    }}
                                  >
                                    <Eye className="h-4 w-4 mr-1" />
                                    View
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-1"
                                    onClick={() => {
                                      setEditingTour(tour);
                                      if (selectedBusiness?.is_blocked) {
                                        toast.error("Cannot edit tour. Your business has been blocked. Please contact admin to unblock.");
                                        return;
                                      }
                                      setShowEditTourModal(true);
                                    }}
                                  >
                                    <Edit className="h-4 w-4 mr-1" />
                                    Edit
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="tour-bookings" className="space-y-6 mt-0">
                    {TOUR_SEAT_BOOKING_DISABLED ? (
                      <Card className="border-dashed border-2 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
                        <CardContent className="p-12 text-center">
                          <AlertTriangle className="h-12 w-12 text-amber-600 mx-auto mb-4" />
                          <p className="text-lg font-semibold text-amber-800 dark:text-amber-200">Tour seat booking is temporarily disabled</p>
                          <p className="text-muted-foreground text-sm mt-2">
                            This feature will be available again when re-enabled. Search for TOUR_SEAT_BOOKING_DISABLED in the codebase to restore it.
                          </p>
                        </CardContent>
                      </Card>
                    ) : !selectedBusiness ? (
                      <Card className="border-dashed border-2 bg-muted/20">
                        <CardContent className="p-12 text-center">
                          <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                          <p className="text-lg font-medium">Select a Business</p>
                          <p className="text-muted-foreground text-sm">
                            Please select a business from the dropdown above to view seat bookings.
                          </p>
                        </CardContent>
                      </Card>
                    ) : loadingBookings ? (
                      <div className="flex justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
                      </div>
                    ) : vendorBookings.filter((b: any) => b.booking_type === "schedule_tour").length === 0 ? (
                      <Card className="border-dashed border-2 bg-muted/20">
                        <CardContent className="p-12 text-center">
                          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                          <p className="text-lg font-medium">No seat bookings yet</p>
                          <p className="text-muted-foreground text-sm">
                            Seat bookings for {selectedBusiness.name} will appear here once customers book seats from your tours.
                          </p>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h2 className="text-2xl font-bold">Seat Bookings</h2>
                            <p className="text-sm text-muted-foreground">
                              Manage tour seat reservations for {selectedBusiness.name}
                            </p>
                          </div>
                          <Badge variant="secondary" className="text-sm font-bold bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300">
                            {vendorBookings.filter((b: any) => b.booking_type === "schedule_tour").length}{" "}
                            Booking{vendorBookings.filter((b: any) => b.booking_type === "schedule_tour").length !== 1 ? "s" : ""}
                          </Badge>
                        </div>
                        <div className="space-y-8">
                          {(() => {
                            // Group bookings by tour_id (primary) - all bookings for the same tour should be grouped together
                            const seatBookings = vendorBookings.filter(
                              (b: any) => b.booking_type === "schedule_tour"
                            );
                            const groupedByTour: Record<string, any[]> = {};

                            seatBookings.forEach((booking: any) => {
                              // Always prioritize tour_id for grouping - this ensures all bookings for the same tour are grouped together
                              // even if they have different tour_schedule_id values
                              let tourKey: string;

                              // Primary grouping: by tour_id (this is the most reliable)
                              if (booking.tour_id) {
                                tourKey = `tour_${booking.tour_id}`;
                              } else {
                                // Fallback: If no tour_id, try to group by tour title (normalized)
                                // This helps when tour_id is missing but bookings are for the same tour
                                const normalizedTitle = (
                                  booking.listing_title || "unknown"
                                )
                                  .trim()
                                  .toLowerCase()
                                  .replace(/\s+/g, "_")
                                  .replace(/[^a-z0-9_]/g, "");

                                if (
                                  normalizedTitle !== "unknown" &&
                                  normalizedTitle !== "booking"
                                ) {
                                  tourKey = `title_${normalizedTitle}`;
                                } else if (booking.tour_schedule_id) {
                                  tourKey = `schedule_${booking.tour_schedule_id}`;
                                } else if (
                                  booking.listing_id &&
                                  booking.listing_id !== 0
                                ) {
                                  tourKey = `listing_${booking.listing_id}`;
                                } else {
                                  tourKey = `booking_${booking.id}`;
                                }
                              }

                              if (!groupedByTour[tourKey]) {
                                groupedByTour[tourKey] = [];
                              }
                              groupedByTour[tourKey].push(booking);
                            });

                            // Sort groups by tour title for better organization
                            const sortedGroups = Object.entries(groupedByTour).sort(
                              (a, b) => {
                                const titleA = a[1][0]?.listing_title || "";
                                const titleB = b[1][0]?.listing_title || "";
                                return titleA.localeCompare(titleB);
                              }
                            );

                            return sortedGroups.map(([tourKey, bookings]) => {
                              // Use first booking as reference for tour details
                              const firstBooking = bookings[0];
                              // Exclude cancelled and appealed from revenue and seat counts (only count active bookings)
                              const activeBookings = bookings.filter(
                                (b: any) => b.status !== "cancelled" && b.status !== "appealed"
                              );
                              const totalSeats = activeBookings.reduce(
                                (sum, b) => sum + (Number(b.seats_booked) || Number(b.quantity) || 1),
                                0
                              );
                              const totalRevenue = activeBookings.reduce(
                                (sum, b) => sum + (Number(b.total_price) || 0),
                                0
                              );

                              // Calculate number of days from start and end dates
                              let calculatedDays = firstBooking.tour_number_of_days || 1;
                              if (firstBooking.tour_start_date && firstBooking.tour_end_date) {
                                const startDate = new Date(firstBooking.tour_start_date);
                                const endDate = new Date(firstBooking.tour_end_date);
                                const daysDiff = differenceInDays(endDate, startDate) + 1; // +1 to include both start and end days
                                if (daysDiff > 0) {
                                  calculatedDays = daysDiff;
                                }
                              } else if (firstBooking.start_date && firstBooking.end_date) {
                                const startDate = new Date(firstBooking.start_date);
                                const endDate = new Date(firstBooking.end_date);
                                const daysDiff = differenceInDays(endDate, startDate) + 1; // +1 to include both start and end days
                                if (daysDiff > 0) {
                                  calculatedDays = daysDiff;
                                }
                              }

                              return (
                                <Card
                                  key={tourKey}
                                  className="overflow-hidden border-2 border-teal-100 dark:border-teal-900 hover:border-teal-300 dark:hover:border-teal-700 transition-all shadow-lg"
                                >
                                  <CardContent className="p-0">
                                    {/* Tour Header Section */}
                                    <div className="bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/30 dark:to-blue-900/30 p-6 border-b-2 border-teal-200 dark:border-teal-800">
                                      <div className="flex flex-col lg:flex-row gap-6">
                                        {/* Tour Image */}
                                        <div className="relative w-full lg:w-1/4 h-48 lg:h-auto overflow-hidden bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                                          {firstBooking.listing_images?.[0] ? (
                                            <img
                                              src={firstBooking.listing_images[0]}
                                              alt={firstBooking.listing_title}
                                              className="w-full h-full object-cover"
                                            />
                                          ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                              <MapPin className="h-12 w-12 text-teal-300 opacity-50" />
                                            </div>
                                          )}
                                          <Badge className="absolute top-3 left-3 bg-teal-500 text-white">
                                            Tour
                                          </Badge>
                                        </div>

                                        {/* Tour Details */}
                                        <div className="flex-1">
                                          <h3 className="font-black text-2xl text-gray-900 dark:text-white mb-3">
                                            {firstBooking.listing_title ||
                                              "Tour Booking"}
                                          </h3>

                                          {/* Route Information */}
                                          {(firstBooking.tour_from_location ||
                                            firstBooking.tour_to_location) && (
                                              <div className="flex items-center gap-2 p-3 bg-white dark:bg-gray-800 rounded-lg mb-4 border border-teal-100 dark:border-teal-900">
                                                <Navigation className="h-4 w-4 text-teal-600 shrink-0" />
                                                <span className="font-semibold text-sm">
                                                  {firstBooking.tour_from_location ||
                                                    firstBooking.tour_start_location ||
                                                    "Start"}
                                                </span>
                                                <span className="text-teal-600">→</span>
                                                <MapPin className="h-4 w-4 text-teal-600 shrink-0" />
                                                <span className="font-semibold text-sm">
                                                  {firstBooking.tour_to_location ||
                                                    firstBooking.tour_end_location ||
                                                    "Destination"}
                                                </span>
                                                {calculatedDays && (
                                                  <Badge
                                                    variant="secondary"
                                                    className="ml-auto text-xs"
                                                  >
                                                    {calculatedDays}{" "}
                                                    {calculatedDays === 1
                                                      ? "Day"
                                                      : "Days"}
                                                  </Badge>
                                                )}
                                              </div>
                                            )}

                                          {/* Tour Summary Stats */}
                                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div className="space-y-1">
                                              <p className="text-xs font-bold text-muted-foreground uppercase">
                                                Tour Date
                                              </p>
                                              <div className="flex items-center gap-1">
                                                <Calendar className="h-4 w-4 text-teal-600" />
                                                <p className="text-sm font-bold">
                                                  {firstBooking.tour_start_date
                                                    ? format(
                                                      new Date(
                                                        firstBooking.tour_start_date
                                                      ),
                                                      "MMM dd"
                                                    )
                                                    : firstBooking.start_date
                                                      ? format(
                                                        new Date(
                                                          firstBooking.start_date
                                                        ),
                                                        "MMM dd"
                                                      )
                                                      : "N/A"}
                                                </p>
                                              </div>
                                              {firstBooking.tour_end_date &&
                                                firstBooking.tour_end_date !==
                                                firstBooking.tour_start_date && (
                                                  <p className="text-xs text-muted-foreground">
                                                    to{" "}
                                                    {format(
                                                      new Date(
                                                        firstBooking.tour_end_date
                                                      ),
                                                      "MMM dd, yyyy"
                                                    )}
                                                  </p>
                                                )}
                                            </div>
                                            <div className="space-y-1">
                                              <p className="text-xs font-bold text-muted-foreground uppercase">
                                                Total Bookings
                                              </p>
                                              <div className="flex items-center gap-1">
                                                <Users className="h-4 w-4 text-teal-600" />
                                                <p className="text-lg font-black text-teal-600">
                                                  {activeBookings.length}
                                                </p>
                                                <span className="text-xs text-muted-foreground">
                                                  booking
                                                  {activeBookings.length !== 1 ? "s" : ""}
                                                </span>
                                              </div>
                                            </div>
                                            <div className="space-y-1">
                                              <p className="text-xs font-bold text-muted-foreground uppercase">
                                                Total Seats
                                              </p>
                                              <div className="flex items-center gap-1">
                                                <Users className="h-4 w-4 text-orange-600" />
                                                <p className="text-lg font-black text-orange-600">
                                                  {totalSeats}
                                                </p>
                                                <span className="text-xs text-muted-foreground">
                                                  seat{totalSeats !== 1 ? "s" : ""}
                                                </span>
                                              </div>
                                              {firstBooking.schedule_total_seats && (
                                                <p className="text-xs text-muted-foreground">
                                                  of {firstBooking.schedule_total_seats}{" "}
                                                  total
                                                </p>
                                              )}
                                            </div>
                                            <div className="space-y-1">
                                              <p className="text-xs font-bold text-muted-foreground uppercase">
                                                Total Revenue
                                              </p>
                                              <p className="text-lg font-black text-emerald-600">
                                                {formatPrice(Number.isFinite(totalRevenue) ? totalRevenue : 0)}
                                              </p>
                                              <p className="text-xs text-muted-foreground">
                                                {firstBooking.currency || "USD"}
                                              </p>
                                            </div>
                                          </div>

                                          {/* View Tour Button */}
                                          {firstBooking.tour_id && (
                                            <div className="mt-4">
                                              <Button
                                                variant="outline"
                                                size="sm"
                                                className="border-teal-200 text-teal-600 hover:bg-teal-50"
                                                onClick={() =>
                                                  window.open(
                                                    `/single-tour/${firstBooking.tour_id}`,
                                                    "_blank"
                                                  )
                                                }
                                              >
                                                <Eye className="h-4 w-4 mr-2" /> View
                                                Tour Details
                                              </Button>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* User Bookings List */}
                                    <div className="p-6">
                                      <div className="mb-4 flex items-center justify-between">
                                        <h4 className="font-bold text-lg text-gray-900 dark:text-white">
                                          Customer Bookings ({bookings.length})
                                        </h4>
                                        <Badge
                                          variant="secondary"
                                          className="bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300"
                                        >
                                          {totalSeats} Total Seats
                                        </Badge>
                                      </div>

                                      <div className="space-y-4">
                                        {bookings.map((booking: any) => {
                                          const isTourRequest = booking.booking_type === 'tour_request';
                                          return (
                                            <Card
                                              key={booking.id}
                                              className={`overflow-hidden border transition-all ${isTourRequest ? 'border-green-300 dark:border-green-700 bg-green-50/30 dark:bg-green-900/10 hover:border-green-400 dark:hover:border-green-600' : 'border-gray-200 dark:border-gray-700 hover:border-teal-300 dark:hover:border-teal-700'}`}
                                            >
                                              <CardContent className="p-4">
                                                {isTourRequest && (
                                                  <div className="mb-4 p-4 bg-gradient-to-r from-green-50 via-emerald-50 to-green-50 dark:from-green-900/30 dark:via-emerald-900/30 dark:to-green-900/30 rounded-xl border-2 border-green-300 dark:border-green-700 shadow-lg">
                                                    <div className="flex items-start gap-3">
                                                      <div className="relative flex-shrink-0">
                                                        <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-75"></div>
                                                        <div className="relative bg-green-500 rounded-full p-2">
                                                          <PartyPopper className="h-6 w-6 text-white" />
                                                        </div>
                                                      </div>
                                                      <div className="flex-1">
                                                        <p className="font-bold text-lg text-green-700 dark:text-green-300 mb-1">
                                                          🎉 Congratulations! Your Bid Was Selected!
                                                        </p>
                                                        <p className="text-sm text-green-600 dark:text-green-400">
                                                          The customer has chosen your proposal. This is a great opportunity to showcase your excellent service and build a strong relationship.
                                                        </p>
                                                        <div className="mt-2 flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
                                                          <CheckCircle2 className="h-3 w-3" />
                                                          <span>Booking confirmed • Payment pending</span>
                                                        </div>
                                                      </div>
                                                    </div>
                                                  </div>
                                                )}
                                                <div className="flex flex-col lg:flex-row gap-4">
                                                  {/* User Information Section */}
                                                  <div className="flex-1">
                                                    <div className="flex items-start gap-4">
                                                      <Avatar className="h-12 w-12 border-2 border-teal-200 dark:border-teal-800">
                                                        {booking.user_avatar ? (
                                                          <AvatarImage
                                                            src={booking.user_avatar}
                                                            alt={booking.user_name}
                                                          />
                                                        ) : null}
                                                        <AvatarFallback className="bg-gradient-to-br from-teal-500 to-blue-500 text-white font-bold">
                                                          {booking.user_name?.[0]?.toUpperCase() ||
                                                            "C"}
                                                        </AvatarFallback>
                                                      </Avatar>
                                                      <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between mb-2">
                                                          <div>
                                                            <h4 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                                                              <User className="h-4 w-4 text-teal-600" />
                                                              {booking.user_name ||
                                                                "Guest Customer"}
                                                            </h4>
                                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                              Booking #{booking.id}
                                                              {isTourRequest && booking.tour_request_id && (
                                                                <span className="ml-2">• Tour Request #{booking.tour_request_id}</span>
                                                              )}
                                                            </p>
                                                          </div>
                                                          <Badge
                                                            className={
                                                              booking.payment_status ===
                                                                "paid"
                                                                ? "bg-emerald-500"
                                                                : "bg-orange-500"
                                                            }
                                                          >
                                                            {booking.payment_status?.toUpperCase() ||
                                                              "UNPAID"}
                                                          </Badge>
                                                        </div>

                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                                                          {booking.user_email && (
                                                            <div className="flex items-center gap-2 text-sm">
                                                              <Mail className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                                                              <a
                                                                href={`mailto:${booking.user_email}`}
                                                                className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 truncate"
                                                                title={booking.user_email}
                                                              >
                                                                {booking.user_email}
                                                              </a>
                                                            </div>
                                                          )}
                                                          {booking.user_phone && (
                                                            <div className="flex items-center gap-2 text-sm">
                                                              <Phone className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                                                              <a
                                                                href={`tel:${booking.user_phone}`}
                                                                className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400"
                                                              >
                                                                {booking.user_phone}
                                                              </a>
                                                            </div>
                                                          )}
                                                        </div>

                                                        <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                                                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                            <Clock className="h-3 w-3" />
                                                            Booked on{" "}
                                                            {format(
                                                              new Date(
                                                                booking.created_at
                                                              ),
                                                              "MMM dd, yyyy 'at' h:mm a"
                                                            )}
                                                          </p>
                                                          {isTourRequest && booking.tour_request_title && (
                                                            <p className="text-xs text-muted-foreground mt-1">
                                                              Tour Request: {booking.tour_request_title}
                                                            </p>
                                                          )}
                                                        </div>
                                                      </div>
                                                    </div>
                                                  </div>

                                                  {/* Booking Details Section */}
                                                  <div className="lg:w-64 flex flex-col gap-3">
                                                    <div className="grid grid-cols-2 gap-3">
                                                      <div className="space-y-1">
                                                        <p className="text-xs font-bold text-muted-foreground uppercase">
                                                          {isTourRequest ? 'People' : 'Seats'}
                                                        </p>
                                                        <div className="flex items-center gap-1">
                                                          <Users className="h-4 w-4 text-teal-600" />
                                                          <p className="text-lg font-black text-teal-600">
                                                            {isTourRequest ? (booking.quantity || 1) : (booking.seats_booked || booking.quantity || 1)}
                                                          </p>
                                                        </div>
                                                      </div>
                                                      <div className="space-y-1">
                                                        <p className="text-xs font-bold text-muted-foreground uppercase">
                                                          Amount
                                                        </p>
                                                        <p className="text-lg font-black text-emerald-600">
                                                          {formatPrice(
                                                            booking.total_price
                                                          )}
                                                        </p>
                                                      </div>
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                      {booking.user_id && (
                                                        <Button
                                                          size="sm"
                                                          className="bg-teal-600 hover:bg-teal-700 w-full h-8 text-xs flex items-center justify-center gap-1.5"
                                                          onClick={() => {
                                                            const isTourRequestBooking = booking.booking_type === 'tour_request';
                                                            const chatListingId = isTourRequestBooking
                                                              ? null
                                                              : (booking.tour_id || booking.listing_id || 0);
                                                            openChat(
                                                              booking.user_id,
                                                              chatListingId,
                                                              booking.user_name ||
                                                              "Customer"
                                                            );
                                                          }}
                                                        >
                                                          <MessageCircle className="h-3 w-3" />
                                                          Chat
                                                        </Button>
                                                      )}

                                                      {(booking.payment_status === "unpaid" || booking.payment_status !== "paid") &&
                                                        booking.status !== "cancelled" &&
                                                        booking.status !== "appealed" && (
                                                          <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 text-xs border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                                                            onClick={async () => {
                                                              if (
                                                                confirm(
                                                                  `Mark booking #${booking.id} as paid?`
                                                                )
                                                              ) {
                                                                try {
                                                                  await api.updateBookingPaymentStatus(
                                                                    booking.id,
                                                                    "paid"
                                                                  );
                                                                  toast.success(
                                                                    "Payment status updated"
                                                                  );
                                                                  fetchBookings();
                                                                } catch (e: any) {
                                                                  toast.error(
                                                                    e.message ||
                                                                    "Failed to update"
                                                                  );
                                                                }
                                                              }
                                                            }}
                                                          >
                                                            Mark as Paid
                                                          </Button>
                                                        )}

                                                      {booking.status !== "cancelled" &&
                                                        booking.status !== "completed" &&
                                                        booking.status !== "appealed" &&
                                                        !booking.refund_appealed_at && (
                                                          <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 text-xs border-red-200 text-red-600 hover:bg-red-50"
                                                            onClick={() => {
                                                              setBookingToCancel({ id: booking.id, title: booking.listing_title || "Tour booking" });
                                                              setCancelBookingReason("");
                                                              setShowCancelBookingModal(true);
                                                            }}
                                                          >
                                                            Cancel
                                                          </Button>
                                                        )}

                                                      {booking.status === "cancelled" && (
                                                        <Badge className="w-full justify-center bg-red-500">
                                                          CANCELLED
                                                        </Badge>
                                                      )}
                                                    </div>
                                                  </div>
                                                </div>
                                              </CardContent>
                                            </Card>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              );
                            })
                          })()}
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  {/* Tour Reviews & Complaints Tab */}
                  <TabsContent value="tour-reviews-complaints" className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Tour Reviews Section */}
                      <Card className="border-2">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Star className="h-5 w-5 text-yellow-500" />
                            Tour Reviews & Ratings
                          </CardTitle>
                          <CardDescription>
                            Customer feedback on your tour seat bookings
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          {loadingTourReviews ? (
                            <div className="py-12 text-center">
                              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                            </div>
                          ) : tourReviews.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl">
                              <Star className="h-12 w-12 mx-auto mb-4 opacity-20" />
                              <p>No tour reviews yet.</p>
                            </div>
                          ) : (
                            <div className="space-y-4 max-h-[600px] overflow-y-auto">
                              {tourReviews.map((review: any) => (
                                <Card key={`tour-review-${review.id}`} className="border">
                                  <CardContent className="p-4">
                                    <div className="flex items-start justify-between mb-2">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          <Avatar className="h-8 w-8">
                                            <AvatarImage src={review.user_avatar} />
                                            <AvatarFallback>{review.user_name?.[0]}</AvatarFallback>
                                          </Avatar>
                                          <div>
                                            <p className="font-bold text-sm">{review.user_name}</p>
                                            <p className="text-xs text-muted-foreground">
                                              {new Date(review.created_at).toLocaleDateString()}
                                            </p>
                                          </div>
                                        </div>
                                        {review.tour_title && (
                                          <div className="mt-2">
                                            <Button
                                              variant="link"
                                              className="h-auto p-0 text-xs text-primary hover:underline"
                                              onClick={() => {
                                                if (review.tour_id) {
                                                  window.open(`/single-tour/${review.tour_id}`, '_blank');
                                                }
                                              }}
                                            >
                                              {review.tour_title} →
                                            </Button>
                                          </div>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-1">
                                        {[...Array(5)].map((_, i) => (
                                          <Star
                                            key={`tour-review-${review.id}-star-${i}`}
                                            className={`h-4 w-4 ${i < review.rating
                                              ? "fill-yellow-400 text-yellow-400"
                                              : "text-muted-foreground"
                                              }`}
                                          />
                                        ))}
                                      </div>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-2">{review.comment}</p>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* Tour Complaints Section */}
                      <Card className="border-2">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-red-500" />
                            Tour Complaints
                          </CardTitle>
                          <CardDescription>
                            Issues reported by customers about your tours
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          {loadingTourComplaints ? (
                            <div className="py-12 text-center">
                              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                            </div>
                          ) : tourComplaints.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl">
                              <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-20" />
                              <p>No tour complaints yet.</p>
                            </div>
                          ) : (
                            <div className="space-y-4 max-h-[600px] overflow-y-auto">
                              {tourComplaints.map((complaint: any) => (
                                <Card key={`tour-complaint-${complaint.id}`} className="border">
                                  <CardContent className="p-4">
                                    <div className="flex items-start justify-between mb-2">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          <Avatar className="h-8 w-8">
                                            <AvatarImage src={complaint.user_avatar} />
                                            <AvatarFallback>{complaint.user_name?.[0]}</AvatarFallback>
                                          </Avatar>
                                          <div>
                                            <p className="font-bold text-sm">{complaint.user_name}</p>
                                            <p className="text-xs text-muted-foreground">
                                              {new Date(complaint.created_at).toLocaleDateString()}
                                            </p>
                                          </div>
                                        </div>
                                        {complaint.tour_title && (
                                          <div className="mt-2">
                                            <Button
                                              variant="link"
                                              className="h-auto p-0 text-xs text-primary hover:underline"
                                              onClick={() => {
                                                if (complaint.tour_id) {
                                                  window.open(`/single-tour/${complaint.tour_id}`, '_blank');
                                                }
                                              }}
                                            >
                                              {complaint.tour_title} →
                                            </Button>
                                          </div>
                                        )}
                                      </div>
                                      <Badge
                                        variant={
                                          complaint.status === 'pending' ? 'destructive' :
                                            complaint.status === 'resolved' ? 'default' :
                                              complaint.status === 'in_progress' ? 'secondary' : 'outline'
                                        }
                                        className="text-xs"
                                      >
                                        {complaint.status}
                                      </Badge>
                                    </div>
                                    <div className="mt-2">
                                      <p className="font-semibold text-sm mb-1">{complaint.subject}</p>
                                      <p className="text-sm text-muted-foreground">{complaint.description}</p>
                                      {complaint.admin_response && (
                                        <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">Admin Response:</p>
                                          <p className="text-xs text-muted-foreground">{complaint.admin_response}</p>
                                        </div>
                                      )}
                                    </div>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                </Tabs>
              )}
            </TabsContent>


            <TabsContent value="offers" className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-bold">Offer Requests</h2>
                <Badge variant="secondary" className="text-xs font-bold py-1">
                  {userRequests.filter((r: any) => r.status === "pending").length}{" "}
                  Action Required
                </Badge>
              </div>
              {loadingRequests ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : userRequests.length === 0 ? (
                <Card className="border-dashed border-2 py-12 text-center bg-muted/10">
                  <MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-20" />
                  <p className="font-medium">No inquiries yet</p>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {userRequests.map((request: any) => (
                    <Card
                      key={request.id}
                      className="border-none shadow-sm hover:shadow-md transition-shadow"
                    >
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-4">
                              <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                                <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">
                                  {request.user_name?.[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h3 className="font-bold text-lg leading-tight">
                                  {request.title}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                  Request from{" "}
                                  <span className="font-bold text-gray-900 dark:text-gray-100">
                                    {request.user_name}
                                  </span>
                                </p>
                              </div>
                            </div>

                            {(() => {
                              const steps = [
                                { label: "Inquiry Received", description: "From customer", icon: MessageSquare },
                                { label: "Offer Sent", description: request.offered_price ? `Proposed ${formatPrice(request.offered_price)}` : "Pending response", icon: Clock },
                                { label: "Accepted & Booked", description: "Booking confirmed", icon: CheckCircle2 }
                              ];
                              let currentStep = 0;
                              if (request.offer_status === "accepted") {
                                currentStep = 2;
                              } else if (request.offer_status === "responded") {
                                currentStep = 1;
                              }
                              return (
                                <div className="mb-6 bg-gray-50/50 dark:bg-gray-900/30 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                                  <BookingStepper steps={steps} currentStep={currentStep} />
                                </div>
                              );
                            })()}

                            <div className="grid grid-cols-2 gap-4 text-xs">
                              <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50/50 dark:bg-blue-900/10 scale-100">
                                <Calendar className="h-3.5 w-3.5 text-blue-500" />
                                <div className="flex flex-col">
                                  <span>
                                    {format(
                                      new Date(request.requested_start),
                                      "MMM dd"
                                    )}{" "}
                                    -{" "}
                                    {format(
                                      new Date(request.requested_end),
                                      "MMM dd, yyyy"
                                    )}
                                  </span>
                                  <span className="text-[10px] font-bold text-blue-600 mt-0.5">
                                    {(() => {
                                      const start = new Date(request.requested_start);
                                      const end = new Date(request.requested_end);
                                      const days = differenceInDays(end, start) + 1;
                                      return `${days} ${days === 1 ? 'Day' : 'Days'}`;
                                    })()}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50/50 dark:bg-emerald-900/10">
                                <Plus className="h-3.5 w-3.5 text-emerald-500" />
                                <span>{request.quantity} Guests</span>
                              </div>
                            </div>
                            {request.user_message && (
                              <p className="mt-4 text-sm text-muted-foreground leading-relaxed italic border-l-4 pl-3 bg-muted/30 py-2 rounded-r-lg">
                                "{request.user_message}"
                              </p>
                            )}
                          </div>

                          <div className="md:text-right flex flex-col justify-between h-full min-w-[140px]">
                            <div>
                              <p className="text-[10px] text-muted-foreground uppercase font-black mb-1">
                                Base Price
                              </p>
                              <p className="text-2xl font-black text-gray-900 dark:text-white mb-4">
                                {formatPrice(request.price)}
                              </p>
                            </div>

                            <div className="flex flex-col gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full text-xs h-8"
                                onClick={() =>
                                  window.open(
                                    `/singleProduct/${request.listing_id}`,
                                    "_blank"
                                  )
                                }
                              >
                                <Eye className="h-3 w-3 mr-1" /> View Product
                              </Button>

                              <Button
                                size="sm"
                                className="bg-blue-600 hover:bg-blue-700 w-full h-8 text-xs flex items-center justify-center gap-1.5"
                                onClick={() => {
                                  openChat(
                                    request.user_id,
                                    request.listing_id,
                                    request.user_name || "Customer"
                                  );
                                }}
                              >
                                <MessageCircle className="h-3 w-3" />
                                Chat with User
                              </Button>

                              {request.offer_status === null ? (
                                <Button
                                  onClick={() => handleOpenOfferModal(request)}
                                  className="bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/20 w-full"
                                >
                                  <Plus className="h-4 w-4 mr-2" /> Create Offer
                                </Button>
                              ) : (
                                <div className="space-y-2 text-right">
                                  <div className="flex justify-end gap-2">
                                    <Badge
                                      className={
                                        request.offer_status === "accepted"
                                          ? "bg-emerald-500"
                                          : request.offer_status === "rejected" ||
                                            request.offer_status === "cancelled"
                                            ? "bg-red-500"
                                            : "bg-blue-500"
                                      }
                                    >
                                      {request.offer_status.toUpperCase()}
                                    </Badge>
                                  </div>
                                  {request.offered_price && (
                                    <p className="font-bold text-lg">
                                      {formatPrice(request.offered_price)}
                                    </p>
                                  )}

                                  {request.offer_status === "responded" && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="text-red-500 hover:text-red-700 hover:bg-red-50 h-6 text-xs w-full justify-end px-0"
                                      onClick={async () => {
                                        if (confirm("Cancel this offer?")) {
                                          try {
                                            await api.cancelOffer(
                                              request.offer_id
                                            );
                                            toast.success("Offer cancelled");
                                            fetchUserRequests();
                                          } catch (e) {
                                            toast.error("Failed to cancel offer");
                                          }
                                        }
                                      }}
                                    >
                                      Cancel Offer
                                    </Button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="bookings" className="space-y-6">
              <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-white dark:bg-gray-900 border-b">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg">Active Bookings</h3>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="font-bold">
                        {vendorBookings.length} Total
                      </Badge>
                      <div className="flex items-center gap-2 border rounded-lg p-1 bg-muted/30">
                        <Button
                          size="sm"
                          variant={bookingView === "list" ? "default" : "ghost"}
                          onClick={() => setBookingView("list")}
                          className="h-7 text-xs"
                        >
                          List
                        </Button>
                        <Button
                          size="sm"
                          variant={bookingView === "calendar" ? "default" : "ghost"}
                          onClick={() => setBookingView("calendar")}
                          className="h-7 text-xs"
                        >
                          <Calendar className="h-3 w-3 mr-1" />
                          Calendar
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {loadingBookings ? (
                    <div className="py-20 text-center">
                      <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
                    </div>
                  ) : vendorBookings.length === 0 ? (
                    <div className="py-20 text-center text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-3 opacity-20" />
                      <p>No confirmed bookings yet.</p>
                    </div>
                  ) : bookingView === "calendar" ? (
                    <div className="p-6">
                      <BookingsCalendarView
                        bookings={vendorBookings}
                        openChat={async (vendorId: string, listingId: string, recipientName: string, recipientImage?: string) => {
                          await openChat(vendorId, listingId, recipientName, recipientImage);
                        }}
                        onBookingClick={(booking) => {
                          setSelectedBooking(booking);
                          setShowBookingDetailsModal(true);
                        }}
                      />
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <div className="overflow-x-auto rounded-lg border border-gray-100 dark:border-gray-800">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50/50 dark:bg-gray-900/50">
                            <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              <th className="px-6 py-4 text-left w-24">ID</th>
                              <th className="px-6 py-4 text-left">Product</th>
                              <th className="px-6 py-4 text-left">Guest</th>
                              <th className="px-6 py-4 text-left">Schedule</th>
                              <th className="px-6 py-4 text-left">Amount</th>
                              <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-gray-950">
                            {vendorBookings.map((b) => {
                              const isTourBooking = b.booking_type === 'schedule_tour' || (b.booking_type === 'tour' && b.tour_schedule_id && b.seats_booked);
                              const isTourRequest = b.booking_type === 'tour_request';

                              // Helper to get image safely
                              const imageUrl = (() => {
                                if (b.listing_images && Array.isArray(b.listing_images) && b.listing_images.length > 0) return b.listing_images[0];
                                if (b.listing_image) return b.listing_image;
                                if (b.image) return b.image;
                                return "https://placehold.co/100x100?text=No+Image";
                              })();

                              return (
                                <tr
                                  key={b.id}
                                  className={`hover:bg-gray-50/50 dark:hover:bg-gray-900/20 transition-all cursor-pointer group
                                    ${isTourRequest ? 'bg-blue-50/30' : ''}`}
                                  onClick={() => {
                                    setSelectedBooking(b);
                                    setShowBookingDetailsModal(true);
                                  }}
                                >
                                  {/* ID Column */}
                                  <td className="px-6 py-4 align-top">
                                    <div className="flex flex-col gap-1">
                                      <span className="font-mono font-bold text-xs text-muted-foreground">#{b.id}</span>
                                      {isTourRequest && (
                                        <Badge variant="secondary" className="text-[10px] bg-blue-100 text-blue-700 w-fit px-1.5 py-0">Bid Won</Badge>
                                      )}
                                    </div>
                                  </td>

                                  {/* Product Column */}
                                  <td className="px-6 py-4 align-top">
                                    <div className="flex items-start gap-3 max-w-[250px]">
                                      <div className="h-12 w-12 rounded-lg bg-gray-100 overflow-hidden shrink-0 shadow-sm border border-gray-200">
                                        <img
                                          src={imageUrl}
                                          alt="Product"
                                          className="h-full w-full object-cover"
                                          onError={(e) => {
                                            (e.target as HTMLImageElement).src = "https://placehold.co/100x100?text=Box";
                                          }}
                                        />
                                      </div>
                                      <div className="flex flex-col gap-0.5">
                                        <p className="font-bold text-sm text-gray-900 dark:text-gray-100 leading-snug line-clamp-2">
                                          {b.listing_title || b.tour_request_title || 'Tour Booking'}
                                        </p>
                                        <div className="flex items-center gap-2 mt-1">
                                          {isTourBooking && !isTourRequest ? (
                                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-emerald-50 text-emerald-700 border-emerald-200">
                                              Tour Seat
                                            </Badge>
                                          ) : isTourRequest ? (
                                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-blue-50 text-blue-700 border-blue-200">
                                              Custom Idea
                                            </Badge>
                                          ) : (
                                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                              Listing
                                            </Badge>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </td>

                                  {/* Guest Column */}
                                  <td className="px-6 py-4 align-top">
                                    <div className="flex items-center gap-3">
                                      <Avatar className="h-8 w-8 border border-gray-200">
                                        <AvatarImage src={b.user_image || ""} />
                                        <AvatarFallback className="bg-gray-100 text-gray-600 text-xs">
                                          {b.user_name?.[0] || "?"}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div className="flex flex-col">
                                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                          {b.user_name || 'Guest User'}
                                        </p>
                                        <p className="text-xs text-muted-foreground">Customer</p>
                                      </div>
                                    </div>
                                  </td>

                                  {/* Schedule Column */}
                                  <td className="px-6 py-4 align-top">
                                    <div className="flex flex-col gap-1">
                                      <div className="flex items-center gap-1.5 text-sm text-gray-700 dark:text-gray-300">
                                        <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                        <span>
                                          {b.tour_start_date
                                            ? format(new Date(b.tour_start_date), "MMM dd")
                                            : b.start_date
                                              ? format(new Date(b.start_date), "MMM dd")
                                              : "N/A"}
                                        </span>
                                        <span className="text-gray-400">-</span>
                                        <span>
                                          {b.tour_end_date
                                            ? format(new Date(b.tour_end_date), "MMM dd, yyyy")
                                            : b.end_date
                                              ? format(new Date(b.end_date), "MMM dd, yyyy")
                                              : "N/A"}
                                        </span>
                                      </div>
                                      {b.status === "cancelled" && (
                                        <Badge variant="destructive" className="w-fit text-[10px] py-0">CANCELLED</Badge>
                                      )}
                                      {b.status === "appealed" && (
                                        <Badge className="w-fit text-[10px] py-0 bg-yellow-500 hover:bg-yellow-600">APPEALED</Badge>
                                      )}
                                    </div>
                                  </td>

                                  {/* Payment Column */}
                                  <td className="px-6 py-4 align-top">
                                    <div className="flex flex-col gap-1">
                                      <p className="font-bold text-sm text-gray-900 dark:text-gray-100">
                                        {formatPrice(b.total_price)}
                                      </p>
                                      <div className="flex items-center gap-2">
                                        <Badge
                                          className={`text-[10px] px-1.5 py-0 border ${b.payment_status === "paid"
                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 shadow-none hover:bg-emerald-100"
                                            : "bg-amber-50 text-amber-700 border-amber-200 shadow-none hover:bg-amber-100"
                                            }`}
                                        >
                                          {b.payment_status?.toUpperCase() || 'UNPAID'}
                                        </Badge>
                                        <span className="text-[10px] text-muted-foreground capitalize">{b.payment_method}</span>
                                      </div>
                                    </div>
                                  </td>

                                  {/* Actions Column */}
                                  <td className="px-6 py-4 align-top text-right">
                                    <div className="flex flex-col items-end gap-2">
                                      {/* Chat Button */}
                                      {b.user_id && (
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          className="h-7 text-xs flex items-center gap-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 hover:text-blue-700 w-full justify-start"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            openChat(b.user_id, b.listing_id || 0, b.user_name || "Customer");
                                          }}
                                        >
                                          <MessageCircle className="h-3 w-3" />
                                          Chat
                                        </Button>
                                      )}

                                      {/* Mark Paid Button */}
                                      {b.payment_status !== "paid" && b.status !== "cancelled" && b.status !== "appealed" && (
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          className="h-7 text-xs flex items-center gap-1.5 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 hover:text-emerald-700 w-full justify-start"
                                          onClick={async (e) => {
                                            e.stopPropagation();
                                            if (confirm("Mark this booking as PAID?")) {
                                              try {
                                                await api.updateBookingPaymentStatus(b.id, "paid");
                                                toast.success("Payment marked as PAID");
                                                fetchBookings();
                                              } catch (err) {
                                                toast.error("Failed to update status");
                                              }
                                            }
                                          }}
                                        >
                                          <CheckCircle2 className="h-3 w-3" />
                                          Mark Paid
                                        </Button>
                                      )}

                                      {/* Cancel Button */}
                                      {b.status !== "cancelled" && b.status !== "appealed" && !b.refund_appealed_at && (
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          className="h-7 text-xs flex items-center gap-1.5 text-rose-600 hover:bg-rose-50 hover:text-rose-700 w-full justify-start"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setBookingToCancel({ id: b.id, title: b.listing_title || b.tour_request_title || "Booking" });
                                            setCancelBookingReason("");
                                            setShowCancelBookingModal(true);
                                          }}
                                        >
                                          <X className="h-3 w-3" />
                                          Cancel
                                        </Button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="staff" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-2 border-none shadow-sm">
                  <CardHeader>
                    <CardTitle>Manage staff</CardTitle>
                    <CardDescription>
                      View and manage allocated staff. Only the business owner can add or remove staff.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loadingStaff ? (
                      <div className="py-12 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      </div>
                    ) : businessStaff.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl">
                        <p>No staff members assigned yet. Allocate staff using the form on the right.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {businessStaff.map((staff) => (
                          <div
                            key={staff.id}
                            className="flex items-center justify-between p-4 bg-white dark:bg-gray-900 border rounded-xl hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-center gap-4">
                              <Avatar>
                                <AvatarImage src={staff.avatar_url} />
                                <AvatarFallback>{staff.name?.[0] || "?"}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-bold">{staff.name || "—"}</p>
                                <p className="text-sm text-muted-foreground">{staff.email}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={staff.role === "manager" ? "default" : "secondary"}
                                className="capitalize shrink-0"
                              >
                                {staff.role}
                              </Badge>
                              {selectedBusiness?.user_role === "owner" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="shrink-0"
                                    title="Manage"
                                    onClick={() => toast.info(`${staff.name || staff.email} – Role: ${staff.role}`)}
                                  >
                                    Manage
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="shrink-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                    title="Remove from business"
                                    onClick={() => setStaffToRemove({ id: staff.id, name: staff.name, email: staff.email })}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="h-fit border-none shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">Allocate staff</CardTitle>
                    <CardDescription>Add a user by email to give them access to this business. (Owner only.)</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {selectedBusiness?.user_role !== "owner" ? (
                      <p className="text-sm text-muted-foreground py-4">Only the business owner can add new staff members.</p>
                    ) : (
                      <form onSubmit={handleAddStaff} className="space-y-4">
                        <div className="space-y-2">
                          <Label>Email address</Label>
                          <Input
                            required
                            type="email"
                            value={newStaffEmail}
                            onChange={(e) => setNewStaffEmail(e.target.value)}
                            placeholder="colleague@example.com"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Role</Label>
                          <select
                            className="w-full h-10 px-3 border rounded-md bg-transparent text-sm"
                            value={newStaffRole}
                            onChange={(e) => setNewStaffRole(e.target.value)}
                          >
                            <option value="manager">Staff member</option>
                          </select>
                          <p className="text-[10px] text-muted-foreground">
                            Staff can manage listings, bookings, and messages for this business.
                          </p>
                        </div>
                        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                          Add staff member
                        </Button>
                      </form>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Confirm remove staff dialog */}
              <Dialog open={!!staffToRemove} onOpenChange={(open) => !open && setStaffToRemove(null)}>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Remove staff member</DialogTitle>
                    <DialogDescription>
                      {staffToRemove
                        ? `Remove ${staffToRemove.name || staffToRemove.email || "this user"} from ${selectedBusiness?.name || "this business"}? They will lose access to the business dashboard.`
                        : ""}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setStaffToRemove(null)} disabled={!!removingStaffId}>
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={handleRemoveStaff}
                      disabled={!!removingStaffId}
                    >
                      {removingStaffId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" />}
                      {removingStaffId ? "Removing…" : "Remove"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </TabsContent>

            <TabsContent
              value="messages"
              className="bg-white dark:bg-gray-950 rounded-2xl border shadow-lg overflow-hidden h-[650px]"
            >
              <div className="flex h-full">
                <div className="w-full md:w-80 border-r flex flex-col bg-slate-50/30">
                  <div className="p-5 border-b bg-white dark:bg-gray-900">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-lg">Inquiries</h3>
                        <div className="flex gap-2 mt-2">
                          <Badge
                            variant="secondary"
                            className="text-[10px] py-0 px-2"
                          >
                            {vendorChats.length} Conversations
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => fetchChats()}
                        title="Refresh messages"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    {loadingChats ? (
                      <div className="py-12 text-center">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                      </div>
                    ) : vendorChats.length > 0 ? (
                      <div className="divide-y dark:divide-gray-800">
                        {vendorChats.map((chat, index) => (
                          <div
                            key={`chat-${chat.id}-${chat.user_id}-${index}`}
                            onClick={() => setSelectedChat(chat)}
                            className={`p-4 flex items-center gap-3 cursor-pointer relative group transition-all ${selectedChat?.id === chat.id
                              ? "bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-600"
                              : "hover:bg-muted/50"
                              }`}
                          >
                            <Avatar className="h-10 w-10 border shadow-sm shrink-0">
                              <AvatarImage src={chat.user_image} />
                              <AvatarFallback className="font-bold">
                                {chat.user_name?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0 pr-4">
                              <h4 className="font-bold text-sm truncate">
                                {chat.user_name}
                              </h4>
                              <p className="text-[10px] text-muted-foreground truncate uppercase font-medium">
                                {chat.listing_title}
                              </p>
                            </div>
                            <button
                              onClick={(e) => handleDeleteChat(chat.id, e)}
                              className="absolute right-3 opacity-0 group-hover:opacity-100 p-1.5 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
                              disabled={deletingChat === chat.id}
                            >
                              {deletingChat === chat.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-20 text-center opacity-40">
                        <MessageSquare className="h-8 w-8 mx-auto mb-2" />
                        <p className="text-xs">No active chats</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex-1 flex flex-col bg-white dark:bg-gray-950 min-w-0">
                  {selectedChat ? (
                    <div className="flex flex-col h-full min-h-0">
                      <div className="p-4 border-b flex items-center justify-between bg-white dark:bg-gray-900 shrink-0">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                            <AvatarImage src={selectedChat.user_image} />
                            <AvatarFallback>
                              {selectedChat.user_name?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-bold text-sm">
                              {selectedChat.user_name}
                            </h3>
                            <p className="text-[10px] text-muted-foreground uppercase">
                              {selectedChat.listing_title}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-xs h-7 px-2"
                          asChild
                        >
                          <Link
                            href={`/singleProduct/${selectedChat.listing_id}`}
                          >
                            Listing Details
                          </Link>
                        </Button>
                      </div>
                      <div className="flex-1 overflow-hidden relative min-h-0">
                        <ChatView
                          chatId={selectedChat.id}
                          recipientName={selectedChat.user_name}
                          recipientImage={selectedChat.user_image}
                          businessIsBlocked={selectedChat.business_is_blocked}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                      <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-6">
                        <MessageCircle className="h-8 w-8 text-blue-600 opacity-30" />
                      </div>
                      <h3 className="font-bold text-lg">Client Messenger</h3>
                      <p className="text-xs text-muted-foreground max-w-[240px] mt-2 leading-relaxed">
                        Select a guest inquiry to begin coordination and booking
                        discussions.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="bids" className="space-y-6">
              {!selectedBusiness ? (
                <Card className="border-dashed border-2 bg-muted/20">
                  <CardContent className="p-12 text-center">
                    <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                    <p className="text-lg font-medium">Select a Business</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Please select a business to view its bids
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-none shadow-sm overflow-hidden">
                  <CardHeader className="bg-white dark:bg-gray-900 border-b">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-lg">My Tour Request Bids</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Bids for <span className="font-semibold">{selectedBusiness.name}</span>
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    {loadingBids ? (
                      <div className="py-20 text-center">
                        <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
                      </div>
                    ) : vendorBids.length === 0 ? (
                      <div className="py-20 text-center text-muted-foreground">
                        <DollarSign className="h-12 w-12 mx-auto mb-3 opacity-20" />
                        <p>No bids submitted yet.</p>
                      </div>
                    ) : (
                      <div className="divide-y">
                        {vendorBids.map((bid: any) => {
                          const isSelected = bid.is_selected;
                          const bookingStatus = bid.booking_status;
                          const canAccept = isSelected && bookingStatus === 'pending';
                          const isAccepted = bookingStatus === 'confirmed';
                          const isRejected = bid.status === 'rejected';
                          const isWithdrawn = bid.status === 'withdrawn';

                          return (
                            <div
                              key={bid.id}
                              className={`p-6 hover:bg-muted/30 transition-colors ${isSelected && !isAccepted
                                ? 'bg-yellow-50 dark:bg-yellow-900/10 border-l-4 border-l-yellow-500'
                                : isAccepted
                                  ? 'bg-green-50 dark:bg-green-900/10 border-l-4 border-l-green-500'
                                  : isRejected
                                    ? 'bg-red-50 dark:bg-red-900/10 border-l-4 border-l-red-500'
                                    : ''
                                }`}
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <h4 className="font-bold text-lg">{bid.request_title || 'Tour Request'}</h4>
                                    {isSelected && !isAccepted && (
                                      <Badge className="bg-yellow-500 text-white animate-pulse">
                                        Selected - Awaiting Acceptance
                                      </Badge>
                                    )}
                                    {isAccepted && (
                                      <Badge className="bg-green-500 text-white">
                                        <CheckCircle2 className="h-3 w-3 mr-1" />
                                        Accepted & Confirmed
                                      </Badge>
                                    )}
                                    {isRejected && (
                                      <Badge variant="destructive">Rejected</Badge>
                                    )}
                                    {isWithdrawn && (
                                      <Badge variant="secondary">Withdrawn</Badge>
                                    )}
                                    {!isSelected && !isRejected && !isWithdrawn && (
                                      <Badge variant="outline">Pending</Badge>
                                    )}
                                  </div>

                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Business</p>
                                      <div className="flex items-center gap-2">
                                        {bid.business_logo && (
                                          <Avatar className="h-6 w-6">
                                            <AvatarImage src={bid.business_logo} />
                                            <AvatarFallback>{bid.business_name?.[0]}</AvatarFallback>
                                          </Avatar>
                                        )}
                                        <p className="font-semibold text-sm">{bid.business_name || 'N/A'}</p>
                                      </div>
                                    </div>
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Bid Amount</p>
                                      <p className="font-bold text-lg text-green-600">
                                        {formatPrice(bid.bid_amount)} {bid.currency || 'USD'}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Trip Schedule</p>
                                      <div className="flex flex-col">
                                        <p className="font-semibold text-sm">
                                          {bid.request_start_date ? (
                                            <>
                                              {format(new Date(bid.request_start_date), 'MMM dd')}
                                              {bid.request_end_date ? ` - ${format(new Date(bid.request_end_date), 'MMM dd, yyyy')}` : ''}
                                            </>
                                          ) : 'N/A'}
                                        </p>
                                        {bid.request_start_date && bid.request_end_date && (
                                          <p className="text-[10px] font-bold text-blue-600">
                                            {(() => {
                                              const start = new Date(bid.request_start_date);
                                              const end = new Date(bid.request_end_date);
                                              const days = differenceInDays(end, start) + 1;
                                              return `${days} ${days === 1 ? 'Day' : 'Days'}`;
                                            })()}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">People</p>
                                      <p className="font-semibold text-sm flex items-center gap-1">
                                        <Users className="h-4 w-4" />
                                        {bid.number_of_people || 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-4 mb-3 text-sm">
                                    {bid.request_start_location && (
                                      <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg">
                                        <Navigation className="h-4 w-4 text-blue-600" />
                                        <span className="font-semibold">{bid.request_start_location}</span>
                                      </div>
                                    )}
                                    {bid.request_end_location && (
                                      <>
                                        <span className="text-muted-foreground">→</span>
                                        <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-lg">
                                          <MapPin className="h-4 w-4 text-green-600" />
                                          <span className="font-semibold">{bid.request_end_location}</span>
                                        </div>
                                      </>
                                    )}
                                  </div>

                                  {bid.short_note && (
                                    <p className="text-sm text-muted-foreground italic mb-2">
                                      "{bid.short_note}"
                                    </p>
                                  )}

                                  {bid.detailed_proposal && (
                                    <details className="mt-2">
                                      <summary className="text-sm font-semibold text-muted-foreground cursor-pointer hover:text-foreground">
                                        View Detailed Proposal
                                      </summary>
                                      <p className="text-sm mt-2 p-3 bg-muted rounded-lg whitespace-pre-wrap">
                                        {bid.detailed_proposal}
                                      </p>
                                    </details>
                                  )}

                                  <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                                    <Clock className="h-3 w-3" />
                                    <span>
                                      Submitted {format(new Date(bid.created_at), 'MMM dd, yyyy HH:mm')}
                                    </span>
                                    {bid.requester_name && (
                                      <>
                                        <span>•</span>
                                        <span>Requested by {bid.requester_name}</span>
                                      </>
                                    )}
                                  </div>
                                </div>

                                <div className="flex flex-col gap-2 min-w-[150px]">
                                  {canAccept && (
                                    <>
                                      <Button
                                        onClick={() => handleAcceptBid(bid.id)}
                                        className="bg-green-600 hover:bg-green-700 text-white"
                                      >
                                        <CheckCircle2 className="h-4 w-4 mr-2" />
                                        Accept & Confirm
                                      </Button>
                                      <Button
                                        onClick={() => {
                                          setSelectedBidToCancel(bid);
                                          setShowCancelBidModal(true);
                                        }}
                                        variant="destructive"
                                        className="w-full"
                                      >
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Cancel Bid
                                      </Button>
                                    </>
                                  )}
                                  {bid.cancel_reason && (
                                    <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                      <p className="text-xs font-semibold text-red-700 dark:text-red-300 mb-1">Cancellation Reason:</p>
                                      <p className="text-xs text-red-600 dark:text-red-400">{bid.cancel_reason}</p>
                                      {bid.cancelled_at && (
                                        <p className="text-xs text-red-500 dark:text-red-500 mt-1">
                                          Cancelled {format(new Date(bid.cancelled_at), 'MMM dd, yyyy HH:mm')}
                                        </p>
                                      )}
                                    </div>
                                  )}
                                  {bid.request_id && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => window.open(`/tour-request/${bid.request_id}`, '_blank')}
                                    >
                                      <Eye className="h-4 w-4 mr-2" />
                                      View Request
                                    </Button>
                                  )}
                                  {bid.booking_id && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        const booking = vendorBookings.find((b: any) => b.id === bid.booking_id);
                                        if (booking) {
                                          setSelectedBooking(booking);
                                          setShowBookingDetailsModal(true);
                                        }
                                      }}
                                    >
                                      <Calendar className="h-4 w-4 mr-2" />
                                      View Booking
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Cancel Bid Modal */}
            <Dialog open={showCancelBidModal} onOpenChange={setShowCancelBidModal}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-red-600">
                    <AlertCircle className="h-5 w-5" />
                    Cancel Selected Bid
                  </DialogTitle>
                  <DialogDescription>
                    Please provide a reason for cancelling this bid. The user will be notified and can select another bid.
                  </DialogDescription>
                </DialogHeader>
                {selectedBidToCancel && (
                  <div className="space-y-4">
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm font-semibold mb-1">Tour Request:</p>
                      <p className="text-sm">{selectedBidToCancel.request_title || 'N/A'}</p>
                      <p className="text-sm font-semibold mt-2 mb-1">Bid Amount:</p>
                      <p className="text-sm text-green-600 font-bold">
                        {formatPrice(selectedBidToCancel.bid_amount)} {selectedBidToCancel.currency || 'USD'}
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="cancel-reason" className="text-sm font-semibold">
                        Cancel Reason <span className="text-red-500">*</span>
                      </Label>
                      <Textarea
                        id="cancel-reason"
                        placeholder="Please explain why you are cancelling this bid..."
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        className="mt-2 min-h-[100px]"
                        required
                      />
                    </div>
                    <div className="flex gap-2 justify-end pt-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowCancelBidModal(false);
                          setSelectedBidToCancel(null);
                          setCancelReason("");
                        }}
                        disabled={cancellingBid}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleCancelBid}
                        disabled={!cancelReason.trim() || cancellingBid}
                      >
                        {cancellingBid ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Cancelling...
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 mr-2" />
                            Cancel Bid
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>

            {/* Cancel Booking Modal - reason required for admin */}
            <Dialog open={showCancelBookingModal} onOpenChange={(open) => { setShowCancelBookingModal(open); if (!open) { setBookingToCancel(null); setCancelBookingReason(""); } }}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Cancel Booking</DialogTitle>
                  <DialogDescription>
                    Please provide a reason for cancelling this booking. This will be visible to the admin.
                    and cancellation will affected your  account reaching to the guest
                  </DialogDescription>
                </DialogHeader>
                {bookingToCancel && (
                  <div className="space-y-4 pt-2">
                    <p className="text-sm text-muted-foreground">
                      Booking #{bookingToCancel.id} {bookingToCancel.title ? `· ${bookingToCancel.title}` : ""}
                    </p>
                    <div>
                      <Label htmlFor="cancel-booking-reason" className="text-sm font-semibold">
                        Reason <span className="text-red-500">*</span>
                      </Label>
                      <Textarea
                        id="cancel-booking-reason"
                        placeholder="e.g. Customer request, schedule change, insufficient availability..."
                        value={cancelBookingReason}
                        onChange={(e) => setCancelBookingReason(e.target.value)}
                        className="mt-2 min-h-[100px]"
                        required
                      />
                    </div>
                    <div className="flex gap-2 justify-end pt-2">
                      <Button
                        variant="outline"
                        onClick={() => { setShowCancelBookingModal(false); setBookingToCancel(null); setCancelBookingReason(""); }}
                        disabled={cancellingBooking}
                      >
                        Keep Booking
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={async () => {
                          if (!bookingToCancel || !cancelBookingReason.trim()) return;
                          setCancellingBooking(true);
                          try {
                            await api.cancelBooking(bookingToCancel.id, { reason: cancelBookingReason.trim() });
                            toast.success("Booking cancelled");
                            setShowCancelBookingModal(false);
                            setBookingToCancel(null);
                            setCancelBookingReason("");
                            fetchBookings();
                          } catch (e: any) {
                            toast.error(e?.message || "Failed to cancel");
                          } finally {
                            setCancellingBooking(false);
                          }
                        }}
                        disabled={!cancelBookingReason.trim() || cancellingBooking}
                      >
                        {cancellingBooking ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                        Confirm Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>

            <TabsContent value="reviews-complaints" className="space-y-6">
              {/* Refund appeals: bookings where customer appealed after cancellation */}
              {(() => {
                const refundAppeals = (vendorBookings || []).filter(
                  (b: any) => b.status === "appealed" || (b.refund_appealed_at != null && b.status === "cancelled")
                );
                return refundAppeals.length > 0 ? (
                  <Card className="border-2 border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/10">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-amber-600" />
                        Refund appeals
                      </CardTitle>
                      <CardDescription>
                        Customers have requested a refund appeal after cancellation. An admin will review these requests.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4 max-h-[400px] overflow-y-auto">
                        {refundAppeals.map((booking: any) => (
                          <Card key={booking.id} className="border border-amber-200 dark:border-amber-800">
                            <CardContent className="p-4">
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                <div className="flex items-start gap-3">
                                  <Avatar className="h-10 w-10 border-2 border-amber-200 dark:border-amber-800">
                                    {booking.user_avatar ? (
                                      <AvatarImage src={booking.user_avatar} alt={booking.user_name} />
                                    ) : null}
                                    <AvatarFallback className="bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200">
                                      {booking.user_name?.[0]?.toUpperCase() || "?"}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <p className="font-bold text-sm">{booking.user_name || "Guest"}</p>
                                    <p className="text-xs text-muted-foreground">
                                      Booking #{booking.id}
                                      {booking.listing_title || booking.tour_id ? (
                                        <span className="ml-1">
                                          • {booking.listing_title || "Tour booking"}
                                        </span>
                                      ) : null}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      Appeal submitted{" "}
                                      {booking.refund_appealed_at
                                        ? format(new Date(booking.refund_appealed_at), "MMM dd, yyyy 'at' h:mm a")
                                        : "—"}
                                    </p>
                                    {booking.refund_granted_at && (
                                      <Badge className="mt-2 w-fit bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200 text-xs">
                                        Refund granted by admin {format(new Date(booking.refund_granted_at), "MMM dd")}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  {(booking.tour_id || booking.listing_id) && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="text-xs"
                                      onClick={() => {
                                        if (booking.tour_id) {
                                          window.open(`/single-tour/${booking.tour_id}`, "_blank");
                                        } else {
                                          window.open(`/singleProduct/${booking.listing_id}`, "_blank");
                                        }
                                      }}
                                    >
                                      View {booking.tour_id ? "Tour" : "Listing"}
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ) : null;
              })()}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Reviews Section */}
                <Card className="border-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Star className="h-5 w-5 text-yellow-500" />
                      Reviews & Ratings
                    </CardTitle>
                    <CardDescription>
                      Customer feedback on your listings and tours
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loadingReviews ? (
                      <div className="py-12 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      </div>
                    ) : vendorReviews.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl">
                        <Star className="h-12 w-12 mx-auto mb-4 opacity-20" />
                        <p>No reviews yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-[600px] overflow-y-auto">
                        {vendorReviews.map((review: any) => (
                          <Card key={review.id} className="border">
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Avatar className="h-8 w-8">
                                      <AvatarImage src={review.user_avatar} />
                                      <AvatarFallback>{review.user_name?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <p className="font-bold text-sm">{review.user_name}</p>
                                      <p className="text-xs text-muted-foreground">
                                        {new Date(review.created_at).toLocaleDateString()}
                                      </p>
                                    </div>
                                  </div>
                                  {(review.listing_title || review.tour_title) && (
                                    <div className="mt-2">
                                      <Button
                                        variant="link"
                                        className="h-auto p-0 text-xs text-primary hover:underline"
                                        onClick={() => {
                                          if (review.tour_id) {
                                            window.open(`/single-tour/${review.tour_id}`, '_blank');
                                          } else if (review.listing_id) {
                                            window.open(`/singleProduct/${review.listing_id}`, '_blank');
                                          }
                                        }}
                                      >
                                        {review.tour_title || review.listing_title} →
                                      </Button>
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center gap-1">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-4 w-4 ${i < review.rating
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-muted-foreground"
                                        }`}
                                    />
                                  ))}
                                </div>
                              </div>
                              <p className="text-sm text-muted-foreground mt-2">{review.comment}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Complaints Section */}
                <Card className="border-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-red-500" />
                      Complaints
                    </CardTitle>
                    <CardDescription>
                      Issues reported by customers
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loadingComplaints ? (
                      <div className="py-12 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      </div>
                    ) : vendorComplaints.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl">
                        <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-20" />
                        <p>No complaints yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-[600px] overflow-y-auto">
                        {vendorComplaints.map((complaint: any) => (
                          <Card key={complaint.id} className="border">
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Avatar className="h-8 w-8">
                                      <AvatarImage src={complaint.user_avatar} />
                                      <AvatarFallback>{complaint.user_name?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <p className="font-bold text-sm">{complaint.user_name}</p>
                                      <p className="text-xs text-muted-foreground">
                                        {new Date(complaint.created_at).toLocaleDateString()}
                                      </p>
                                    </div>
                                  </div>
                                  {(complaint.listing_title || complaint.tour_title) && (
                                    <div className="mt-2">
                                      <Button
                                        variant="link"
                                        className="h-auto p-0 text-xs text-primary hover:underline"
                                        onClick={() => {
                                          if (complaint.tour_id) {
                                            window.open(`/single-tour/${complaint.tour_id}`, '_blank');
                                          } else if (complaint.listing_id) {
                                            window.open(`/singleProduct/${complaint.listing_id}`, '_blank');
                                          }
                                        }}
                                      >
                                        {complaint.tour_title || complaint.listing_title} →
                                      </Button>
                                    </div>
                                  )}
                                </div>
                                <Badge
                                  variant={
                                    complaint.status === 'pending' ? 'destructive' :
                                      complaint.status === 'resolved' ? 'default' :
                                        complaint.status === 'in_progress' ? 'secondary' : 'outline'
                                  }
                                  className="text-xs"
                                >
                                  {complaint.status}
                                </Badge>
                              </div>
                              <div className="mt-2">
                                <p className="font-semibold text-sm mb-1">{complaint.subject}</p>
                                <p className="text-sm text-muted-foreground">{complaint.description}</p>
                                {complaint.admin_response && (
                                  <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                    <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">Admin Response:</p>
                                    <p className="text-xs text-muted-foreground">{complaint.admin_response}</p>
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="payouts" className="space-y-6 mt-0">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Payment & Commission</h2>
                  <p className="text-sm text-muted-foreground">Billing by date range: payable to you (vendor) and pay to system (10% commission)</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Label className="text-muted-foreground whitespace-nowrap">From</Label>
                  <Input
                    type="date"
                    value={billingFromDate}
                    onChange={(e) => setBillingFromDate(e.target.value)}
                    className="w-[140px]"
                  />
                  <Label className="text-muted-foreground whitespace-nowrap">To</Label>
                  <Input
                    type="date"
                    value={billingToDate}
                    onChange={(e) => setBillingToDate(e.target.value)}
                    className="w-[140px]"
                  />
                  <Button size="sm" variant="secondary" onClick={fetchEarningsAndPayouts} disabled={loadingEarnings}>
                    {loadingEarnings ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                  </Button>
                </div>
              </div>
              {loadingEarnings ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : !vendorEarnings ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <Banknote className="h-10 w-10 mx-auto mb-4 opacity-20" />
                    <p>Unable to load earnings.</p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardContent className="pt-6">
                        <p className="text-sm font-medium text-muted-foreground">Total received (paid bookings)</p>
                        <p className="text-2xl font-bold text-emerald-600">{formatPrice(vendorEarnings.summary?.totalEarned ?? 0)}</p>
                        {(vendorEarnings.summary?.totalEarnedLkr || selectedBusiness?.usd_to_lkr_rate) && (
                          <p className="text-sm font-medium text-emerald-600/70">
                            ≈ {new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(vendorEarnings.summary?.totalEarnedLkr || (vendorEarnings.summary?.totalEarned ?? 0) * selectedBusiness.usd_to_lkr_rate)}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">{billingFromDate} – {billingToDate}</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <p className="text-sm font-medium text-muted-foreground">Pay to system (system charge, {vendorEarnings.summary?.commissionRate ?? 10}%)</p>
                        <p className="text-2xl font-bold text-amber-600">{formatPrice(vendorEarnings.summary?.totalCommission ?? 0)}</p>
                        {(vendorEarnings.summary?.totalCommissionLkr || selectedBusiness?.usd_to_lkr_rate) && (
                          <p className="text-sm font-medium text-amber-600/70">
                            ≈ {new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(vendorEarnings.summary?.totalCommissionLkr || (vendorEarnings.summary?.totalCommission ?? 0) * selectedBusiness.usd_to_lkr_rate)}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">{billingFromDate} – {billingToDate}</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <p className="text-sm font-medium text-muted-foreground">Payable to you (vendor, 90%)</p>
                        <p className="text-2xl font-bold text-blue-600">{formatPrice(vendorEarnings.summary?.totalPayout ?? 0)}</p>
                        {(vendorEarnings.summary?.totalPayoutLkr || selectedBusiness?.usd_to_lkr_rate) && (
                          <p className="text-sm font-medium text-blue-600/70">
                            ≈ {new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(vendorEarnings.summary?.totalPayoutLkr || (vendorEarnings.summary?.totalPayout ?? 0) * selectedBusiness.usd_to_lkr_rate)}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">{billingFromDate} – {billingToDate}</p>
                      </CardContent>
                    </Card>
                  </div>
                  <Card>
                    <CardHeader>
                      <CardTitle>Weekly Payouts & Settlement</CardTitle>
                      <CardDescription>
                        Breakdown of Online (Card) vs Cash sales. Your <strong>Net Payout</strong> is calculated as:
                        <br />
                        <code>(Online Sales - 10% Comm.) - (Cash Sales 10% Comm.)</code>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {vendorPayoutsList.length === 0 ? (
                        <p className="text-center py-8 text-muted-foreground">No weekly data for the selected range.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Week</TableHead>
                                <TableHead className="text-right">Online Sales</TableHead>
                                <TableHead className="text-right">Cash Sales</TableHead>
                                <TableHead className="text-right">Total Comm.</TableHead>
                                <TableHead className="text-right">Net Payout</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead></TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {vendorPayoutsList.map((row: any, idx: number) => (
                                <TableRow key={`${row.weekStart}-${idx}`}>
                                  <TableCell className="whitespace-nowrap">{row.weekStart ? format(new Date(row.weekStart), 'MMM dd, yyyy') : '—'}</TableCell>
                                  <TableCell className="text-right">{formatPrice(Number(row.onlineSales) || 0)}</TableCell>
                                  <TableCell className="text-right">{formatPrice(Number(row.cashSales) || 0)}</TableCell>
                                  <TableCell className="text-right text-red-500">-{formatPrice(Number(row.commissionTotal) || 0)}</TableCell>
                                  <TableCell className="text-right font-bold">
                                    <span className={row.netPayout >= 0 ? 'text-green-600' : 'text-red-600'}>
                                      {formatPrice(Math.abs(Number(row.netPayout) || 0))}
                                    </span>
                                    {(row.netPayoutLkr || selectedBusiness?.usd_to_lkr_rate) && (
                                      <span className="text-[10px] text-muted-foreground block">
                                        ≈ {new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(Math.abs(Number(row.netPayoutLkr) || (Number(row.netPayout) || 0) * selectedBusiness.usd_to_lkr_rate))}
                                      </span>
                                    )}
                                    {row.netPayout < 0 && <span className="text-xs text-muted-foreground block">(You owe system)</span>}
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant={row.netPayout >= 0 ? 'default' : 'secondary'} className={row.netPayout < 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
                                      {row.payoutStatus}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={async () => {
                                        try {
                                          await api.downloadPayoutPDF(row.vendorId, row.weekStart, row.businessId);
                                          toast.success('Downloading PDF...');
                                        } catch (e) {
                                          toast.error('Failed to download PDF');
                                        }
                                      }}
                                    >
                                      <FileText className="h-4 w-4 mr-1" />
                                      PDF
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>
            <TabsContent value="settings" className="space-y-6">
              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle>Business Details</CardTitle>
                  <CardDescription>
                    Update your business public profile and verification details.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Business Images */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Business Logo</Label>
                      <div className="flex items-center gap-4">
                        <div className="h-20 w-20 rounded-full bg-slate-100 overflow-hidden border">
                          {selectedBusiness?.logo_url ? (
                            <img src={selectedBusiness.logo_url} className="h-full w-full object-cover" alt="Logo" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-slate-400">
                              <TrendingUp className="h-8 w-8" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                toast.loading('Uploading logo...');
                                const formData = new FormData();
                                formData.append('logo', file);
                                await api.updateBusiness(selectedBusiness.id, formData);
                                toast.dismiss();
                                toast.success('Logo updated');
                                fetchBusinesses();
                              } catch (err) {
                                toast.error('Failed to upload logo');
                              }
                            }}
                          />
                          <p className="text-xs text-muted-foreground mt-1">Recommended 1:1 aspect ratio</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Cover Image</Label>
                      <div className="flex flex-col gap-3">
                        <div className="h-32 w-full rounded-lg bg-slate-100 overflow-hidden border relative">
                          {selectedBusiness?.cover_image_url ? (
                            <img src={selectedBusiness.cover_image_url} className="h-full w-full object-cover" alt="Cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-slate-400">
                              <span className="text-sm">No cover image</span>
                            </div>
                          )}
                        </div>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              toast.loading('Uploading cover image...');
                              const formData = new FormData();
                              formData.append('cover_image', file);
                              await api.updateBusiness(selectedBusiness.id, formData);
                              toast.dismiss();
                              toast.success('Cover image updated');
                              fetchBusinesses();
                            } catch (err) {
                              toast.error('Failed to upload cover image');
                            }
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    toast.loading('Saving details...');
                    api.updateBusiness(selectedBusiness.id, formData)
                      .then(() => {
                        toast.dismiss();
                        toast.success('Business details updated');
                        fetchBusinesses();
                      })
                      .catch((err) => {
                        toast.dismiss();
                        toast.error(err.message || 'Failed to update details');
                      });
                  }} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Business Name</Label>
                        <Input name="name" defaultValue={selectedBusiness?.name} />
                      </div>
                      <div className="space-y-2">
                        <Label>Business Type</Label>
                        <Input value={selectedBusiness?.type} disabled className="bg-muted" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea name="description" defaultValue={selectedBusiness?.description} rows={3} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Phone</Label>
                        <Input name="phone" defaultValue={selectedBusiness?.phone} />
                      </div>
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <Input name="email" defaultValue={selectedBusiness?.email} />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <Button type="submit">Save Business Details</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle>Bank Account Details</CardTitle>
                  <CardDescription>
                    These details will be used for your weekly payouts.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const data = Object.fromEntries(formData.entries());
                    toast.loading('Saving bank details...'); // Show immediate feedback

                    api.updateBusiness(selectedBusiness.id, data)
                      .then(() => {
                        toast.dismiss(); // Clear loading toast
                        toast.success('Bank details saved');
                        fetchBusinesses();
                      })
                      .catch(() => {
                        toast.dismiss();
                        toast.error('Failed to save bank details');
                      });
                  }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Bank Name</Label>
                        <Input name="bank_name" defaultValue={selectedBusiness?.bank_name || ''} placeholder="e.g. Chase Bank" required />
                      </div>
                      <div className="space-y-2">
                        <Label>Branch Name</Label>
                        <Input name="bank_branch" defaultValue={selectedBusiness?.bank_branch || ''} placeholder="e.g. New York Main" required />
                      </div>
                      <div className="space-y-2">
                        <Label>Account Holder Name</Label>
                        <Input name="bank_account_holder_name" defaultValue={selectedBusiness?.bank_account_holder_name || ''} placeholder="Full Name on Account" required />
                      </div>
                      <div className="space-y-2">
                        <Label>Account Number</Label>
                        <Input name="bank_account_number" defaultValue={selectedBusiness?.bank_account_number || ''} placeholder="**************" required />
                      </div>
                    </div>
                    <div className="flex justify-end pt-4">
                      <Button type="submit">Save Bank Details</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle>Currency Settings</CardTitle>
                  <CardDescription>
                    Configure currency conversion for your dashboard views.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const data = Object.fromEntries(formData.entries());
                    toast.loading('Saving currency settings...');

                    api.updateBusiness(selectedBusiness.id, data)
                      .then(() => {
                        toast.dismiss();
                        toast.success('Currency settings saved');
                        fetchBusinesses();
                      })
                      .catch((err) => {
                        toast.dismiss();
                        toast.error(err.message || 'Failed to save currency settings');
                      });
                  }}>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>USD to LKR Exchange Rate</Label>
                        <div className="flex items-center gap-3">
                          <Input
                            name="usd_to_lkr_rate"
                            type="number"
                            step="0.01"
                            defaultValue={selectedBusiness?.usd_to_lkr_rate || '300.00'}
                            className="max-w-[200px]"
                            required
                          />
                          <span className="text-sm text-muted-foreground">1 USD = ??? LKR</span>
                        </div>
                        <p className="text-xs text-muted-foreground italic">
                          Current display logic: All standard prices are in USD. This rate is used to show estimated Sri Lankan Rupee equivalents in your financial dashboard.
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={async () => {
                          try {
                            toast.loading('Fetching latest rate...');
                            const res = await api.refreshBusinessRate(selectedBusiness.id);
                            toast.dismiss();
                            toast.success(`Latest rate fetched: ${res.rate} LKR`);
                            fetchBusinesses();
                          } catch (err: any) {
                            toast.dismiss();
                            toast.error(err.message || 'Failed to fetch latest rate');
                          }
                        }}
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Fetch Latest Rate
                      </Button>
                      <Button type="submit">Update Exchange Rate</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle>Business Settings</CardTitle>
                  <CardDescription>
                    Manage your business configuration and danger zone.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="border border-red-200 bg-red-50 dark:bg-red-900/10 rounded-xl p-6">
                    <h3 className="text-red-600 font-bold flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 rotate-180" /> Danger Zone
                    </h3>
                    <p className="text-sm text-red-600/80 mt-1">
                      Deleting your business will hide it from the platform and
                      archive all associated data.
                    </p>
                    <div className="mt-4 flex justify-end">
                      <Button
                        variant="destructive"
                        onClick={async () => {
                          if (
                            confirm(
                              "Are you sure you want to delete this business? This action cannot be easily undone."
                            )
                          ) {
                            try {
                              await api.deleteBusiness(selectedBusiness.id);
                              toast.success("Business deleted");
                              setSelectedBusiness(null);
                              // clear param and refresh
                              router.push("/vendordashboard");
                              fetchBusinesses();
                            } catch (e: any) {
                              toast.error("Failed to delete business");
                            }
                          }
                        }}
                      >
                        Delete Business
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>



      <CreateTourModal
        open={showCreateTourModal}
        onOpenChange={setShowCreateTourModal}
        onSubmit={async (data) => {
          if (
            !data.title ||
            data.pricePerSeat <= 0 ||
            !data.startDate ||
            !data.endDate ||
            !data.totalSeats
          ) {
            toast.error("Title, price, dates and seats are required");
            return;
          }

          // Use FormData like listings (backend handles B2 upload server-side)
          const formData = new FormData();
          formData.append("title", data.title.trim());
          formData.append("from_location", data.fromLocation);
          formData.append("to_location", data.toLocation);
          formData.append("price_per_seat", data.pricePerSeat.toString());
          formData.append("description", data.description || "");
          formData.append("currency", data.currency || "USD");
          formData.append("start_date", data.startDate);
          formData.append("end_date", data.endDate);
          formData.append("total_seats", data.totalSeats.toString());
          if (data.categoryId) {
            formData.append("category_id", data.categoryId.toString());
          }
          if (selectedBusiness) {
            formData.append("business_id", selectedBusiness.id.toString());
          }

          // Append images (max 5) - backend will upload to B2
          if (data.images && data.images.length) {
            data.images.slice(0, 5).forEach((file: File) => {
              formData.append("images", file);
            });
          }

          await api.createTour(formData);

          toast.success("Tour created successfully");
          fetchVendorTours();
          setShowCreateTourModal(false);
        }}
      />

      {/* Edit Listing Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-2xl rounded-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              Edit Listing
            </DialogTitle>
            <DialogDescription>
              Update your listing details and images.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateListing} className="space-y-5 mt-4">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label>Title *</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <select
                  className="w-full h-10 px-3 border rounded-xl"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setSubcategoryId("");
                    setDashboardSubCategories(
                      categories.filter(
                        (c) => c.parent_id === parseInt(e.target.value)
                      )
                    );
                  }}
                >
                  <option value="">Select Category</option>
                  {categories
                    .filter((c) => !c.parent_id)
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Subcategory</Label>
                <select
                  className="w-full h-10 px-3 border rounded-xl"
                  value={subcategoryId}
                  onChange={(e) => setSubcategoryId(e.target.value)}
                  disabled={!categoryId || dashboardSubCategories.length === 0}
                >
                  <option value="">Select Subcategory</option>
                  {dashboardSubCategories.map((subcat) => (
                    <option key={subcat.id} value={subcat.id}>
                      {subcat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Price *</Label>
                <Input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(+e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Price Unit *</Label>
                <select
                  className="w-full h-10 px-3 border rounded-xl"
                  value={priceUnit}
                  onChange={(e) => setPriceUnit(e.target.value)}
                  required
                >
                  <option value="night">/ Night</option>
                  <option value="day">/ Day</option>
                  <option value="tour">/ Tour</option>
                  <option value="person">/ Person</option>
                  <option value="portion">/ Portion</option>
                  <option value="two_portion">/ Two Portion</option>
                  <option value="item">/ Item</option>
                  <option value="hour">/ Hour</option>
                  <option value="fixed">Fixed</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Currency</Label>
              <Input value="USD (US Dollar)" disabled className="bg-muted" />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>City</Label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Country</Label>
                <Input
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Address</Label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Amenities (comma-separated)</Label>
              <Input
                value={amenities}
                onChange={(e) => setAmenities(e.target.value)}
                placeholder="WiFi, Pool, Parking"
              />
            </div>

            {/* Existing Images */}
            {editingListing?.images && editingListing.images.length > 0 && (
              <div className="space-y-2">
                <Label>Current Images</Label>
                <div className="grid grid-cols-3 gap-2">
                  {editingListing.images.map((img: string, index: number) => (
                    <div key={index} className="relative">
                      <img
                        src={img}
                        alt={`Listing image ${index + 1}`}
                        className="w-full h-24 object-cover rounded-md"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Add New Images</Label>
              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) =>
                  setImageFiles(Array.from(e.target.files || []))
                }
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowEditModal(false);
                  setEditingListing(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Listing"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <EditTourModal
        open={showEditTourModal}
        onOpenChange={setShowEditTourModal}
        tour={editingTour}
        onSubmit={async (data) => {
          if (!editingTour || !data.title || data.pricePerSeat <= 0) {
            toast.error("Title and price are required");
            return;
          }

          try {
            const formData = new FormData();
            formData.append("title", data.title.trim());
            formData.append("from_location", data.fromLocation);
            formData.append("to_location", data.toLocation);
            formData.append("price_per_seat", data.pricePerSeat.toString());
            formData.append("description", data.description || "");
            formData.append("currency", data.currency || "USD");
            formData.append(
              "number_of_days",
              (data.numberOfDays || editingTour.number_of_days || 1).toString()
            );

            // Preserve existing images that weren't removed (send as JSON string)
            if (data.existingImages && data.existingImages.length > 0) {
              formData.append(
                "existing_images",
                JSON.stringify(data.existingImages)
              );
            } else {
              formData.append("existing_images", JSON.stringify([]));
            }

            // Add new images if any
            if (data.images && data.images.length) {
              data.images.slice(0, 5).forEach((file: File) => {
                formData.append("images", file);
              });
            }

            if (data.categoryId) {
              formData.append("category_id", data.categoryId.toString());
            }

            if (selectedBusiness) {
              formData.append("business_id", selectedBusiness.id.toString());
            }

            await api.updateTour(editingTour.id, formData);
            toast.success("Tour updated successfully");
            fetchVendorTours();
            setShowEditTourModal(false);
            setEditingTour(null);
          } catch (error: any) {
            console.error("Update tour error:", error);
            toast.error(error?.message || "Failed to update tour");
          }
        }}
      />

      <Dialog open={showOfferModal} onOpenChange={setShowOfferModal}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Submit Personalized Offer
            </DialogTitle>
            <DialogDescription>
              Set a special price and message for {selectedRequest?.user_name}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSendOffer} className="space-y-5 mt-4">
            <div className="p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 flex gap-4">
              <div className="flex-1">
                <p className="text-xs font-black uppercase text-blue-600 mb-1">
                  Standard Rate
                </p>
                <p className="font-bold text-lg">
                  {formatPrice(selectedRequest?.price || 0)}
                </p>
              </div>
              <div className="flex-1 border-l pl-4">
                <p className="text-xs font-black uppercase text-blue-600 mb-1">
                  Guests
                </p>
                <p className="font-bold text-lg">{selectedRequest?.quantity}</p>
              </div>
              {selectedRequest?.requested_start && selectedRequest?.requested_end && (
                <div className="flex-1 border-l pl-4">
                  <p className="text-xs font-black uppercase text-blue-600 mb-1">
                    Duration
                  </p>
                  <p className="font-bold text-lg">
                    {(() => {
                      const start = new Date(selectedRequest.requested_start);
                      const end = new Date(selectedRequest.requested_end);
                      const days = differenceInDays(end, start) + 1;
                      return `${days} ${days === 1 ? 'Day' : 'Days'}`;
                    })()}
                  </p>
                </div>
              )}
            </div>

            {/* Price Breakdown Panel */}
            {(() => {
              const unitPrice = Number(selectedRequest?.price) || 0;
              const guests = Number(selectedRequest?.quantity) || 1;
              const daysCount =
                selectedRequest?.requested_start && selectedRequest?.requested_end
                  ? Math.max(
                    1,
                    differenceInDays(
                      new Date(selectedRequest.requested_end),
                      new Date(selectedRequest.requested_start)
                    ) + 1
                  )
                  : 1;
              const suggestedTotal = unitPrice * guests * daysCount;
              const priceUnit = selectedRequest?.price_unit || 'unit';
              return (
                <div className="p-4 bg-amber-50 dark:bg-amber-900/10 rounded-2xl border border-amber-100 dark:border-amber-800 text-sm space-y-1.5">
                  <p className="text-xs font-black uppercase tracking-widest text-amber-600 mb-2">Price Breakdown</p>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Unit Price</span>
                    <span className="font-semibold">{formatPrice(unitPrice)} / {priceUnit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">× Guests</span>
                    <span className="font-semibold">{guests}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">× Days</span>
                    <span className="font-semibold">{daysCount}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-1">
                    <span className="font-black">Suggested Total</span>
                    <span className="font-black text-amber-700">{formatPrice(suggestedTotal)}</span>
                  </div>
                </div>
              );
            })()}

            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-widest">
                Special Rate ({selectedRequest?.currency || "USD"})
              </Label>
              <Input
                type="number"
                value={offeredPrice}
                onChange={(e) => setOfferedPrice(Number(e.target.value))}
                required
                className="h-12 text-lg font-bold border-2"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-widest">
                Private Message
              </Label>
              <Textarea
                value={offerMessage}
                onChange={(e) => setOfferMessage(e.target.value)}
                rows={3}
                placeholder="Add a personal touch..."
                className="border-2 rounded-2xl"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowOfferModal(false)}
                className="rounded-xl"
              >
                Discard
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="rounded-xl px-8 bg-blue-600 shadow-lg shadow-blue-200"
              >
                Send Offer
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Booking Details Modal */}
      <Dialog open={showBookingDetailsModal} onOpenChange={setShowBookingDetailsModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedBooking ? (() => {
            const isTourBooking = selectedBooking.booking_type === 'schedule_tour' || (selectedBooking.booking_type === 'tour' && selectedBooking.tour_schedule_id);
            const isTourRequest = selectedBooking.booking_type === 'tour_request';

            // Calculate totals if not present
            const total = Number(selectedBooking.total_price) || 0;
            const subtotal = Number(selectedBooking.subtotal) || total;
            const tax = Number(selectedBooking.tax) || 0;
            const serviceFee = Number(selectedBooking.service_fee) || 0;

            const imageUrl = (() => {
              if (selectedBooking.listing_images && Array.isArray(selectedBooking.listing_images) && selectedBooking.listing_images.length > 0) return selectedBooking.listing_images[0];
              if (selectedBooking.listing_image) return selectedBooking.listing_image;
              if (selectedBooking.image) return selectedBooking.image;
              return "https://placehold.co/600x400?text=No+Image";
            })();

            return (
              <div className="space-y-6">
                {/* Header */}
                <DialogHeader className="flex flex-row items-start justify-between border-b pb-4 space-y-0 text-left">
                  <div className="flex-1">
                    <DialogTitle className="text-2xl font-bold flex items-center gap-3 mb-1">
                      Booking #{selectedBooking.id}
                      <Badge className={
                        selectedBooking.status === 'confirmed' || selectedBooking.status === 'completed' ? 'bg-green-500' :
                          selectedBooking.status === 'cancelled' ? 'bg-red-500' :
                            'bg-blue-500'
                      }>
                        {selectedBooking.status?.toUpperCase() || 'PENDING'}
                      </Badge>
                    </DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground flex items-center gap-2">
                      Created on {format(new Date(selectedBooking.created_at), "PPP 'at' p")}
                    </DialogDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground uppercase font-bold tracking-wider">Total Amount</p>
                    <p className="text-3xl font-black text-blue-600">{formatPrice(total)}</p>
                    {(selectedBooking.exchange_rate_lkr || selectedBusiness?.usd_to_lkr_rate) && (
                      <div>
                        <p className="text-sm font-bold text-blue-600/70">
                          ≈ {new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(total * (Number(selectedBooking.exchange_rate_lkr) || selectedBusiness.usd_to_lkr_rate))}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          Exchange Rate: 1 USD = {Number(selectedBooking.exchange_rate_lkr || selectedBusiness.usd_to_lkr_rate).toFixed(2)} LKR
                        </p>
                      </div>
                    )}
                    <Badge variant="outline" className={`mt-1 ${selectedBooking.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                      {selectedBooking.payment_status?.toUpperCase() || 'UNPAID'}
                    </Badge>
                  </div>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column: Product & Schedule */}
                  <div className="space-y-6">
                    <Card className="overflow-hidden border-2">
                      <div className="h-48 bg-gray-100 relative">
                        <img
                          src={imageUrl}
                          alt="Product"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3">
                          {isTourBooking ? (
                            <Badge className="bg-white/90 text-teal-700 hover:bg-white/90 shadow-sm">Tour Booking</Badge>
                          ) : isTourRequest ? (
                            <Badge className="bg-white/90 text-blue-700 hover:bg-white/90 shadow-sm">Custom Request</Badge>
                          ) : (
                            <Badge className="bg-white/90 text-gray-700 hover:bg-white/90 shadow-sm">Accommodation</Badge>
                          )}
                        </div>
                      </div>
                      <CardHeader>
                        <CardTitle className="text-xl leading-snug">
                          {selectedBooking.listing_title || selectedBooking.tour_request_title || "Unknown Product"}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {selectedBooking.listing_address || selectedBooking.location?.address || "Location not available"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-muted-foreground uppercase">Check-in / Start</Label>
                          <div className="flex items-center gap-2 mt-1">
                            <Calendar className="h-4 w-4 text-gray-500" />
                            <p className="font-semibold text-sm">
                              {selectedBooking.tour_start_date ? format(new Date(selectedBooking.tour_start_date), "MMM dd, yyyy") :
                                selectedBooking.start_date ? format(new Date(selectedBooking.start_date), "MMM dd, yyyy") : "N/A"}
                            </p>
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground uppercase">Check-out / End</Label>
                          <div className="flex items-center gap-2 mt-1">
                            <Calendar className="h-4 w-4 text-gray-500" />
                            <p className="font-semibold text-sm">
                              {selectedBooking.tour_end_date ? format(new Date(selectedBooking.tour_end_date), "MMM dd, yyyy") :
                                selectedBooking.end_date ? format(new Date(selectedBooking.end_date), "MMM dd, yyyy") : "N/A"}
                            </p>
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground uppercase">Guests / Seats</Label>
                          <div className="flex items-center gap-2 mt-1">
                            <Users className="h-4 w-4 text-gray-500" />
                            <p className="font-semibold text-sm">
                              {selectedBooking.seats_booked || selectedBooking.quantity || 1} People
                            </p>
                          </div>
                        </div>
                        {isTourBooking && (
                          <div>
                            <Label className="text-xs text-muted-foreground uppercase">Tour Schedule ID</Label>
                            <p className="font-mono text-sm mt-1">#{selectedBooking.tour_schedule_id || "N/A"}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Cancellation Details */}
                    {selectedBooking.status === 'cancelled' && (
                      <Card className="border-red-100 bg-red-50/50 dark:border-red-900/50 dark:bg-red-900/10">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base text-red-700 dark:text-red-400 flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4" /> Cancellation Details
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Cancelled by:</span>
                            <span className="font-semibold">
                              {
                                !selectedBooking.cancelled_by ? 'Unknown' :
                                  String(selectedBooking.cancelled_by) === String(selectedBooking.user_id) ? 'Customer' :
                                    String(selectedBooking.cancelled_by) === String(selectedBooking.vendor_id) ? 'You' :
                                      'Admin'
                              }
                            </span>
                          </div>
                          {selectedBooking.cancellation_reason && (
                            <div>
                              <span className="text-muted-foreground block mb-1">Reason:</span>
                              <p className="font-medium">{selectedBooking.cancellation_reason}</p>
                            </div>
                          )}
                          {selectedBooking.cancelled_at && (
                            <div className="flex justify-between pt-2 border-t border-red-200/50">
                              <span className="text-muted-foreground">Date:</span>
                              <span>{format(new Date(selectedBooking.cancelled_at), "PPP p")}</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    {/* Additional Notes */}
                    {(selectedBooking.notes || selectedBooking.special_requests || selectedBooking.message) && (
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base">Special Instructions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                          {selectedBooking.notes && (
                            <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100 text-yellow-800">
                              <span className="font-semibold block mb-1">Notes:</span>
                              {selectedBooking.notes}
                            </div>
                          )}
                          {selectedBooking.special_requests && (
                            <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-blue-800">
                              <span className="font-semibold block mb-1">Requests:</span>
                              {selectedBooking.special_requests}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {/* Right Column: Customer & Payment */}
                  <div className="space-y-6">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <User className="h-4 w-4" /> Guest Information
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-16 w-16 border-2 border-gray-100">
                            <AvatarImage src={selectedBooking.user_image} />
                            <AvatarFallback className="text-xl bg-gray-100">{selectedBooking.user_name?.[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-bold text-lg">{selectedBooking.user_name || "Guest Customer"}</p>
                            <p className="text-sm text-muted-foreground">ID: #{selectedBooking.user_id}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 gap-3 pt-2">
                          <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                            <Mail className="h-4 w-4 text-gray-400" />
                            <a href={`mailto:${selectedBooking.user_email}`} className="text-sm text-blue-600 hover:underline truncate">
                              {selectedBooking.user_email || "No email provided"}
                            </a>
                          </div>
                          <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <a href={`tel:${selectedBooking.user_phone}`} className="text-sm text-blue-600 hover:underline">
                              {selectedBooking.user_phone || "No phone provided"}
                            </a>
                          </div>
                        </div>
                        {selectedBooking.user_id && (
                          <Button
                            className="w-full mt-2 gap-2"
                            onClick={() => {
                              const chatListingId = selectedBooking.tour_id || selectedBooking.listing_id || 0;
                              openChat(String(selectedBooking.user_id), String(chatListingId), selectedBooking.user_name || "Customer");
                              setShowBookingDetailsModal(false);
                            }}
                          >
                            <MessageCircle className="h-4 w-4" /> Message Guest
                          </Button>
                        )}
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <Banknote className="h-4 w-4" /> Payment Details
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Method</span>
                          <span className="font-medium capitalize flex items-center gap-1">
                            {selectedBooking.payment_method === 'card' ? <CreditCard className="h-3 w-3" /> : <DollarSign className="h-3 w-3" />}
                            {selectedBooking.payment_method === 'cash' ? 'Pay at Property' : (selectedBooking.payment_method || "N/A")}
                          </span>
                        </div>
                        <div className="my-2 border-t border-dashed"></div>
                        {selectedBooking.seats_booked && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Price per person</span>
                            <span>{formatPrice(total / (selectedBooking.seats_booked || 1))} x {selectedBooking.seats_booked}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span>{formatPrice(subtotal)}</span>
                        </div>
                        {tax > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Tax</span>
                            <span>{formatPrice(tax)}</span>
                          </div>
                        )}
                        {serviceFee > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Service Fee</span>
                            <span>{formatPrice(serviceFee)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-bold text-lg pt-2 border-t mt-2">
                          <span>Total</span>
                          <span className="text-blue-600">{formatPrice(total)}</span>
                        </div>

                        {selectedBooking.payment_status !== 'paid' && selectedBooking.status !== 'cancelled' && selectedBooking.status !== 'appealed' && (
                          <Button
                            variant="outline"
                            className="w-full mt-4 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            onClick={async () => {
                              if (confirm("Mark this booking as PAID?")) {
                                try {
                                  await api.updateBookingPaymentStatus(selectedBooking.id, "paid");
                                  toast.success("Marked as Paid");
                                  fetchBookings();
                                  setShowBookingDetailsModal(false);
                                } catch (e) { toast.error("Failed to update"); }
                              }
                            }}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-2" /> Mark as Paid
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t gap-3">
                  <Button variant="outline" onClick={() => setShowBookingDetailsModal(false)}>
                    Close Details
                  </Button>
                </div>
              </div>
            );
          })() : (
            <DialogHeader>
              <DialogTitle>Loading...</DialogTitle>
              <DialogDescription>Please wait...</DialogDescription>
            </DialogHeader>
          )}
        </DialogContent>
      </Dialog>
    </div >
  );
}
