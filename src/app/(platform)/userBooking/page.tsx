"use client"
import React, { Suspense } from 'react';
import PageHeader from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { formatPrice, formatDate } from '@/lib/utils';
import { format, differenceInDays } from 'date-fns';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, Calendar, Users, MessageSquare, CheckCircle2, Clock, DollarSign, CreditCard, Trash2, MessageCircle, Navigation, MapPin, AlertTriangle, Star, Edit, RefreshCw, Plus, Lightbulb, Eye, ChevronDown, ChevronUp, Building2, Phone, Mail, Globe, Award, TrendingUp, PartyPopper, Sparkles, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useSocket } from '@/contexts/SocketContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ChatView } from '@/components/chat/ChatView';
import { BookingStepper } from '@/components/common/BookingStepper';


// TOUR_SEAT_BOOKING_DISABLED – set to false when re-enabling tour seat booking
const TOUR_SEAT_BOOKING_DISABLED = true;

export default function UserBookingsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-primary" />
      </div>
    }>
      <UserBookingsContent />
    </Suspense>
  );
}

function UserBookingsContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { openChat } = useSocket();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = React.useState(tabParam || 'bookings');

  React.useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);
  const [bookings, setBookings] = React.useState<any[]>([]);
  const [tourBookings, setTourBookings] = React.useState<any[]>([]);
  const [requests, setRequests] = React.useState<any[]>([]);
  const [tourRequests, setTourRequests] = React.useState<any[]>([]);
  const [loadingTourRequests, setLoadingTourRequests] = React.useState(false);
  const [expandedRequestId, setExpandedRequestId] = React.useState<number | null>(null);
  const [requestBids, setRequestBids] = React.useState<Record<number, any[]>>({});
  const [loadingBids, setLoadingBids] = React.useState<Record<number, boolean>>({});
  const [selectedBidForDetails, setSelectedBidForDetails] = React.useState<any | null>(null);
  const [showBidDetailsModal, setShowBidDetailsModal] = React.useState(false);
  const [chats, setChats] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [actionLoading, setActionLoading] = React.useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = React.useState(false);
  const [selectedOffer, setSelectedOffer] = React.useState<string | null>(null);
  const [selectedChat, setSelectedChat] = React.useState<any | null>(null);
  const [deletingChat, setDeletingChat] = React.useState<string | number | null>(null);
  const [showChatModal, setShowChatModal] = React.useState(false);
  const [chatModalData, setChatModalData] = React.useState<{ vendorId: number; listingId: number; vendorName: string; chatId?: number } | null>(null);
  const [showComplaintModal, setShowComplaintModal] = React.useState(false);
  const [selectedBookingForComplaint, setSelectedBookingForComplaint] = React.useState<any | null>(null);
  const [complaintSubject, setComplaintSubject] = React.useState("");
  const [complaintDescription, setComplaintDescription] = React.useState("");
  const [submittingComplaint, setSubmittingComplaint] = React.useState(false);
  const [showReviewModal, setShowReviewModal] = React.useState(false);
  const [selectedBookingForReview, setSelectedBookingForReview] = React.useState<any | null>(null);
  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewComment, setReviewComment] = React.useState("");
  const [submittingReview, setSubmittingReview] = React.useState(false);
  const [bookingReviewStatuses, setBookingReviewStatuses] = React.useState<Record<number, { hasReview: boolean; review?: any }>>({});
  const [showBookingConfirmation, setShowBookingConfirmation] = React.useState(false);
  const [confirmedBooking, setConfirmedBooking] = React.useState<any | null>(null);

  const fetchData = React.useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Fetch data with individual error handling
      let bookingsData = [];
      let requestsData = [];
      let chatsData = [];

      try {
        bookingsData = await api.getUserBookings();
      } catch (err: any) {
        console.error("Failed to fetch bookings:", err);
        toast.error(err?.message || "Failed to load bookings");
      }

      try {
        requestsData = await api.getUserRequests();
      } catch (err: any) {
        console.error("Failed to fetch requests:", err);
        toast.error(err?.message || "Failed to load offer requests");
      }

      try {
        chatsData = await api.getMyChats();
      } catch (err: any) {
        console.error("Failed to fetch chats:", err);
        toast.error(err?.message || "Failed to load messages");
        chatsData = [];
      }

      // Process bookings - separate tour bookings from regular bookings
      const allBookings = Array.isArray(bookingsData) ? bookingsData : [];

      // Filter tour bookings (schedule_tour type)
      const filteredTourBookings = allBookings.filter((b: any) => {
        const isTour = b.booking_type === 'schedule_tour' ||
          b.booking_type === 'tour' ||
          b.booking_type === 'Tour' ||
          (b.tour_id && b.tour_id > 0) ||
          (b.tour_schedule_id && b.tour_schedule_id > 0) ||
          (b.seats_booked && b.seats_booked > 0 && !b.guests);
        return isTour;
      });

      // Filter regular bookings (exclude tour bookings)
      const filteredRegularBookings = allBookings.filter((b: any) => {
        const isTour = b.booking_type === 'schedule_tour' ||
          b.booking_type === 'tour' ||
          b.booking_type === 'Tour' ||
          (b.tour_id && b.tour_id > 0) ||
          (b.tour_schedule_id && b.tour_schedule_id > 0) ||
          (b.seats_booked && b.seats_booked > 0 && !b.guests);
        return !isTour;
      });

      // Debug: Log booking types
      console.log(`[UserDashboard] Total bookings: ${allBookings.length}`);
      console.log(`[UserDashboard] Tour bookings: ${filteredTourBookings.length}, Regular bookings: ${filteredRegularBookings.length}`);
      if (filteredTourBookings.length > 0) {
        console.log(`[UserDashboard] Sample tour booking:`, {
          id: filteredTourBookings[0].id,
          booking_type: filteredTourBookings[0].booking_type,
          tour_id: filteredTourBookings[0].tour_id,
          seats_booked: filteredTourBookings[0].seats_booked,
          listing_title: filteredTourBookings[0].listing_title
        });
      }

      setBookings(filteredRegularBookings);
      setTourBookings(filteredTourBookings);

      // Check review status for completed tour bookings
      if (filteredTourBookings.length > 0) {
        const completedBookings = filteredTourBookings.filter((b: any) => b.end_date && new Date(b.end_date) <= new Date());
        if (completedBookings.length > 0) {
          const reviewChecks = completedBookings.map(async (booking: any) => {
            try {
              const status = await api.checkBookingReviewStatus(booking.id);
              return { bookingId: booking.id, status };
            } catch (err) {
              console.error(`Failed to check review status for booking ${booking.id}:`, err);
              return { bookingId: booking.id, status: { hasReview: false } };
            }
          });

          const results = await Promise.all(reviewChecks);
          const statusMap: Record<number, { hasReview: boolean; review?: any }> = {};
          results.forEach(({ bookingId, status }) => {
            statusMap[bookingId] = status;
          });
          setBookingReviewStatuses(statusMap);
        }
      }

      // Process chats - remove duplicates
      const chatList = Array.isArray(chatsData) ? chatsData : [];
      const uniqueChats = chatList.filter((chat: any, index: number, self: any[]) =>
        index === self.findIndex((c: any) => c.id === chat.id)
      );
      setChats(uniqueChats);

      // Keep selected chat updated if it exists (using functional update)
      setSelectedChat((prev: any) => {
        if (prev) {
          const updated = chatList.find((c: any) => c.id === prev.id);
          return updated || prev;
        }
        return prev;
      });

      // Robust extraction for requestsData which might be { success: true, data: [] }
      const actualRequests = requestsData?.data && Array.isArray(requestsData.data)
        ? requestsData.data
        : (Array.isArray(requestsData) ? requestsData : []);

      setRequests(actualRequests);
    } catch (error: any) {
      console.error("Failed to fetch data", error);
      toast.error(error?.message || "Failed to load your bookings and requests");
    } finally {
      setLoading(false);
    }
  }, [user]);

  const handleDeleteChat = async (chatId: string | number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this conversation?')) return;

    setDeletingChat(chatId);
    try {
      await api.deleteChat(chatId);
      toast.success('Conversation deleted');
      if (selectedChat?.id === chatId) setSelectedChat(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete chat');
    } finally {
      setDeletingChat(null);
    }
  };

  // Redirect to home if not authenticated
  React.useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/");
        return;
      }
    }
  }, [user, authLoading, router]);

  React.useEffect(() => {
    if (user && !authLoading) {
      fetchData();
    } else if (!authLoading && !user) {
      // User is not authenticated, stop loading
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  // Separate function to fetch chats only
  const fetchChatsOnly = React.useCallback(async () => {
    if (!user) return [];
    try {
      const data = await api.getMyChats();
      const chatList = Array.isArray(data) ? data : [];

      // Remove duplicates based on chat.id
      const uniqueChats = chatList.filter((chat: any, index: number, self: any[]) =>
        index === self.findIndex((c: any) => c.id === chat.id)
      );

      setChats(uniqueChats);
      return uniqueChats;
    } catch (err: any) {
      console.error("[UserDashboard] Failed to fetch chats:", err);
      toast.error(err?.message || "Failed to load messages");
      setChats([]);
      return [];
    }
  }, [user]);

  // Fetch chats when component mounts or user changes
  React.useEffect(() => {
    if (user && !authLoading) {
      fetchChatsOnly();
    }
  }, [user, authLoading, fetchChatsOnly]);

  // Fetch tour requests
  const fetchTourRequests = React.useCallback(async () => {
    if (!user) return;
    setLoadingTourRequests(true);
    try {
      const response = await api.getUserTourRequests();
      setTourRequests(response.requests || []);
    } catch (error: any) {
      console.error("Failed to fetch tour requests:", error);
      toast.error(error?.message || "Failed to load tour requests");
      setTourRequests([]);
    } finally {
      setLoadingTourRequests(false);
    }
  }, [user]);

  React.useEffect(() => {
    if (user && !authLoading) {
      fetchTourRequests();
    }
  }, [user, authLoading, fetchTourRequests]);

  const fetchBidsForRequest = React.useCallback(async (requestId: number) => {
    setLoadingBids(prev => ({ ...prev, [requestId]: true }));
    try {
      const response = await api.getBidsByRequestId(requestId);
      console.log("Bids response for request", requestId, ":", response);

      // Handle different response formats
      let bids = [];
      if (Array.isArray(response)) {
        bids = response;
      } else if (Array.isArray(response.bids)) {
        bids = response.bids;
      } else if (response.data && Array.isArray(response.data)) {
        bids = response.data;
      }

      console.log("Parsed bids:", bids);

      // Sort by bid amount ascending (lowest first)
      const sortedBids = bids.sort((a: any, b: any) => {
        // Selected bid first, then by amount
        if (a.is_selected) return -1;
        if (b.is_selected) return 1;
        return a.bid_amount - b.bid_amount;
      });

      console.log("Sorted bids:", sortedBids);
      setRequestBids(prev => ({ ...prev, [requestId]: sortedBids }));
    } catch (error: any) {
      console.error("Failed to fetch bids:", error);
      toast.error(error?.message || "Failed to load bids");
      setRequestBids(prev => ({ ...prev, [requestId]: [] }));
    } finally {
      setLoadingBids(prev => ({ ...prev, [requestId]: false }));
    }
  }, []);

  const handleAcceptOffer = async (offerId: string, paymentMethod: string) => {
    setActionLoading(offerId);
    try {
      await api.acceptOffer(offerId, paymentMethod);
      toast.success(paymentMethod === 'card' ? "Payment successful! Booking confirmed." : "Booking confirmed! Please pay by cash on arrival.");
      setShowPaymentModal(false);
      fetchData(); // Refresh all
    } catch (error: any) {
      toast.error(error.message || "Failed to accept offer");
    } finally {
      setActionLoading(null);
    }
  };

  const openPaymentModal = (offerId: string) => {
    setSelectedOffer(offerId);
    setShowPaymentModal(true);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <PageHeader
        title="My Bookings & Requests"
        subtitle="View and manage your past, upcoming trips and special offers."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={(value) => {
          setActiveTab(value);
          if (value === "messages") {
            fetchChatsOnly();
          }
          if (value === "my-requests") {
            fetchTourRequests();
          }
        }} className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Vertical sidebar - left side */}
          <aside className="w-full lg:w-56 xl:w-60 shrink-0 lg:border-r lg:border-border bg-card lg:rounded-r-xl p-2 lg:py-4">
            <TabsList className="flex flex-row lg:flex-col h-auto flex-wrap lg:flex-nowrap bg-transparent p-0 gap-1 w-full">
              <TabsTrigger value="bookings" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5 gap-2">
                <Calendar className="h-4 w-4 shrink-0" />
                <span className="truncate">Bookings</span>
                <Badge variant="secondary" className="ml-1 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 shrink-0">
                  {bookings.length}
                </Badge>
              </TabsTrigger>
              {/* <TabsTrigger value="tour-bookings" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-teal-50 data-[state=active]:text-teal-600 dark:data-[state=active]:bg-teal-900/30 dark:data-[state=active]:text-teal-300 lg:px-3 lg:py-2.5 gap-2">
                <Users className="h-4 w-4 shrink-0" />
                <span className="truncate">Tour Seats</span>
                <Badge variant="secondary" className="ml-1 bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300 shrink-0">
                  {tourBookings.length}
                </Badge>
              </TabsTrigger> */}
              <TabsTrigger value="my-requests" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-purple-50 data-[state=active]:text-purple-600 dark:data-[state=active]:bg-purple-900/30 dark:data-[state=active]:text-purple-300 lg:px-3 lg:py-2.5 gap-2">
                <Navigation className="h-4 w-4 shrink-0" />
                <span className="truncate">My Ideas</span>
                <Badge variant="secondary" className="ml-1 bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 shrink-0">
                  {tourRequests.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="requests" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5 gap-2">
                <MessageSquare className="h-4 w-4 shrink-0" />
                <span className="truncate">Offer Requests</span>
                <Badge
                  variant="secondary"
                  className={`ml-1 shrink-0 ${requests.some(r => r.offer_status === 'responded' && r.offer_id) ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}
                >
                  {requests.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="messages" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5 gap-2">
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span className="truncate">Messages</span>
                <Badge variant="secondary" className="ml-1 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 shrink-0">
                  {chats.length}
                </Badge>
              </TabsTrigger>
            </TabsList>
          </aside>

          {/* Main content area */}
          <div className="flex-1 min-w-0 space-y-6">
            <TabsContent value="bookings" className="space-y-6 mt-0">
              {bookings.length > 0 ? (
                <div className="grid gap-6">
                  {bookings.map((booking: any) => (
                    <Card key={booking.id} className="flex flex-col md:flex-row overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="relative w-full md:w-1/3 h-48 md:h-auto overflow-hidden">
                        <img
                          src={booking.listing_images?.[0] || '/placeholder-listing.jpg'}
                          alt={booking.listing_title}
                          className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                        />
                        {/* Booking status badge - always visible */}
                        {booking.status === 'confirmed' || booking.status === 'active' ? (
                          <Badge className="absolute top-2 left-2 bg-emerald-500 text-white">Confirmed</Badge>
                        ) : booking.status === 'cancelled' ? (
                          <Badge className="absolute top-2 left-2 bg-red-500 text-white">Cancelled</Badge>
                        ) : booking.refund_granted_at ? (
                          <Badge className="absolute top-2 left-2 bg-emerald-500 text-white">Refund granted</Badge>
                        ) : booking.status === 'appealed' ? (
                          <Badge className="absolute top-2 left-2 bg-yellow-500 text-white">Refund appeal pending</Badge>
                        ) : (
                          <Badge className="absolute top-2 left-2 bg-muted text-muted-foreground capitalize">{booking.status || 'Booking'}</Badge>
                        )}
                      </div>
                      <div className="flex-grow p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-gray-900 mb-1">
                              {booking.listing_id && booking.listing_id > 0 ? (
                                <Link href={`/singleProduct/${booking.listing_id}`} className="hover:text-blue-600">
                                  {booking.listing_title || 'Booking'}
                                </Link>
                              ) : booking.tour_id ? (
                                <Link href={`/single-tour/${booking.tour_id}`} className="hover:text-blue-600">
                                  {booking.listing_title || 'Tour Booking'}
                                </Link>
                              ) : (
                                <span>{booking.listing_title || 'Booking'}</span>
                              )}
                            </h3>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Clock className="h-4 w-4 mr-1" />
                              <span>Booked on {formatDate(booking.created_at)}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-gray-900">{formatPrice(booking.total_price)}</p>
                            <p className="text-sm text-muted-foreground capitalize">{booking.currency}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-xl mb-6">
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Dates</p>
                            <p className="text-sm font-semibold">
                              {booking.start_date ? formatDate(booking.start_date) : 'N/A'} - {booking.end_date ? formatDate(booking.end_date) : 'N/A'}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Vendor</p>
                            <p className="text-sm font-semibold">{booking.vendor_name || 'Owner'}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Payment</p>
                            <div className="flex items-center gap-1">
                              <Badge variant="outline" className="text-[10px] capitalize px-1">
                                {booking.payment_method === 'cash' ? 'Pay at Property' : booking.payment_method}
                              </Badge>
                              <Badge className={`text-[10px] px-1 ${booking.payment_status === 'paid' ? 'bg-emerald-500' : 'bg-orange-500'}`}>
                                {booking.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                              </Badge>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Guests</p>
                            <p className="text-sm font-semibold">
                              {(() => {
                                if (booking.quantity) return booking.quantity;
                                if (typeof booking.guests === 'object' && booking.guests?.total) return booking.guests.total;
                                if (typeof booking.guests === 'number') return booking.guests;
                                return 1;
                              })()} Persons
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Status</p>
                            {booking.status === 'confirmed' || booking.status === 'active' ? (
                              <Badge className="bg-emerald-500 text-white"><CheckCircle2 className="h-3 w-3 mr-1 inline" /> Confirmed</Badge>
                            ) : booking.status === 'cancelled' ? (
                              <Badge className="bg-red-500 text-white"><XCircle className="h-3 w-3 mr-1 inline" /> Cancelled</Badge>
                            ) : booking.refund_granted_at ? (
                              <Badge className="bg-emerald-500 text-white"><CheckCircle2 className="h-3 w-3 mr-1 inline" /> Refund granted</Badge>
                            ) : booking.status === 'appealed' ? (
                              <Badge className="bg-yellow-500 text-white">Refund appeal pending</Badge>
                            ) : (
                              <Badge variant="secondary" className="capitalize">{booking.status || '—'}</Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-3">
                          {booking.listing_id && booking.listing_id > 0 && (
                            <Button variant="outline" asChild>
                              <Link href={`/singleProduct/${booking.listing_id}`}>View Listing</Link>
                            </Button>
                          )}
                          {booking.vendor_id && booking.vendor_id > 0 && (
                            <Button
                              className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                              onClick={() => {
                                openChat(booking.vendor_id, booking.listing_id || 0, booking.vendor_name || 'Vendor');
                              }}
                            >
                              <MessageCircle className="h-4 w-4" />
                              <span className="hidden sm:inline">Contact Vendor</span>
                            </Button>
                          )}
                          {booking.status === 'confirmed' || booking.status === 'active' ? (
                            <Button variant="destructive" onClick={async () => {
                              if (confirm("Are you sure you want to cancel this booking?")) {
                                try {
                                  await api.cancelBooking(booking.id);
                                  toast.success("Booking cancelled");
                                  fetchData();
                                } catch (e) { toast.error("Failed to cancel"); }
                              }
                            }}>
                              Cancel Booking
                            </Button>
                          ) : booking.status === 'cancelled' ? (
                            booking.refund_granted_at ? (
                              <Badge className="bg-emerald-500 text-white">Refund granted</Badge>
                            ) : booking.payment_status !== 'paid' ? (
                              <span className="text-sm text-muted-foreground">Not eligible for refund (unpaid booking)</span>
                            ) : (
                              <Button
                                variant="outline"
                                className="text-amber-600 border-amber-200 hover:bg-amber-50 flex items-center gap-2"
                                onClick={async () => {
                                  if (confirm("Submit an appeal for refund? An admin will review your request.")) {
                                    try {
                                      await api.appealBooking(booking.id);
                                      toast.success("Appeal submitted. We will review your refund request.");
                                      fetchData();
                                    } catch (e: any) {
                                      toast.error(e?.message || "Failed to submit appeal");
                                    }
                                  }
                                }}
                              >
                                <AlertTriangle className="h-4 w-4" />
                                Appeal for refund
                              </Button>
                            )
                          ) : booking.status === 'appealed' && !booking.refund_granted_at ? (
                            <Badge className="bg-yellow-500 text-white">Refund appeal pending</Badge>
                          ) : booking.refund_granted_at ? (
                            <Badge className="bg-emerald-500 text-white">Refund granted</Badge>
                          ) : null}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-16 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="bg-gray-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Calendar className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">No bookings found</h3>
                    <p className="text-muted-foreground mb-8">You haven't made any bookings yet. Start exploring the world!</p>
                    <Button asChild size="lg" className="rounded-full px-8">
                      <Link href="/">Explore Listings</Link>
                    </Button>
                  </div>
                </Card>
              )}
            </TabsContent>

            {/* Tour Bookings Tab */}
            <TabsContent value="tour-bookings" className="space-y-6">
              {TOUR_SEAT_BOOKING_DISABLED && (
                <Card className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20">
                  <CardContent className="py-4 flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      Tour seat booking is temporarily disabled. Existing tour bookings are shown below. New seat bookings will be available when the feature is re-enabled.
                    </p>
                  </CardContent>
                </Card>
              )}
              {tourBookings.length > 0 ? (
                <div className="grid gap-6">
                  {tourBookings.map((booking: any) => (
                    <Card key={booking.id} className="flex flex-col md:flex-row overflow-hidden hover:shadow-lg transition-shadow border-2 border-teal-100">
                      <div className="relative w-full md:w-1/3 h-48 md:h-auto overflow-hidden">
                        <img
                          src={booking.listing_images?.[0] || '/placeholder-listing.jpg'}
                          alt={booking.listing_title}
                          className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                        />
                        {/* Booking status - always visible */}
                        {booking.status === 'confirmed' || booking.status === 'active' ? (
                          <Badge className="absolute top-2 left-2 bg-emerald-500 text-white">Confirmed</Badge>
                        ) : booking.status === 'cancelled' ? (
                          <Badge className="absolute top-2 left-2 bg-red-500 text-white">Cancelled</Badge>
                        ) : booking.refund_granted_at ? (
                          <Badge className="absolute top-2 left-2 bg-emerald-500 text-white">Refund granted</Badge>
                        ) : booking.status === 'appealed' ? (
                          <Badge className="absolute top-2 left-2 bg-yellow-500 text-white">Refund appeal pending</Badge>
                        ) : (
                          <Badge className="absolute top-2 left-2 bg-muted text-muted-foreground capitalize">{booking.status || 'Booking'}</Badge>
                        )}
                        <Badge className="absolute top-2 right-2 bg-teal-500">Seat Booking</Badge>
                      </div>
                      <div className="flex-grow p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-gray-900 mb-1">
                              {booking.tour_id ? (
                                <Link href={`/single-tour/${booking.tour_id}`} className="hover:text-teal-600">
                                  {booking.listing_title || 'Tour Booking'}
                                </Link>
                              ) : (
                                <span>{booking.listing_title || 'Tour Booking'}</span>
                              )}
                            </h3>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Clock className="h-4 w-4 mr-1" />
                              <span>Booked on {formatDate(booking.created_at)}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-gray-900">{formatPrice(booking.total_price)}</p>
                            <p className="text-sm text-muted-foreground capitalize">{booking.currency}</p>
                          </div>
                        </div>

                        {/* Route Information */}
                        {(booking.tour_from_location || booking.tour_to_location) && (
                          <div className="flex items-center gap-2 p-3 bg-white dark:bg-gray-800 rounded-lg mb-4 border border-teal-100 dark:border-teal-900">
                            <Navigation className="h-4 w-4 text-teal-600 shrink-0" />
                            <span className="font-semibold text-sm">{booking.tour_from_location || 'Start'}</span>
                            <span className="text-teal-600">→</span>
                            <MapPin className="h-4 w-4 text-teal-600 shrink-0" />
                            <span className="font-semibold text-sm">{booking.tour_to_location || 'Destination'}</span>
                            {booking.tour_number_of_days && (
                              <Badge variant="secondary" className="ml-auto text-xs">
                                {booking.tour_number_of_days} {booking.tour_number_of_days === 1 ? 'Day' : 'Days'}
                              </Badge>
                            )}
                          </div>
                        )}

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-teal-50 dark:bg-teal-900/20 p-4 rounded-xl mb-4">
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Tour Date</p>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-teal-600" />
                              <p className="text-sm font-semibold">
                                {booking.tour_start_date ? formatDate(booking.tour_start_date) : booking.start_date ? formatDate(booking.start_date) : 'N/A'}
                              </p>
                            </div>
                            {booking.tour_end_date && booking.tour_end_date !== booking.tour_start_date && (
                              <p className="text-xs text-muted-foreground">
                                to {formatDate(booking.tour_end_date)}
                              </p>
                            )}
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Seats Booked</p>
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4 text-teal-600" />
                              <p className="text-lg font-black text-teal-600">
                                {booking.seats_booked || booking.quantity || 1}
                              </p>
                              <span className="text-xs text-muted-foreground">seat{booking.seats_booked !== 1 ? 's' : ''}</span>
                            </div>
                            {booking.schedule_total_seats && (
                              <p className="text-xs text-muted-foreground">
                                of {booking.schedule_total_seats} total
                              </p>
                            )}
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Price Per Seat</p>
                            <p className="text-sm font-semibold">
                              {booking.tour_price_per_seat ? formatPrice(booking.tour_price_per_seat) : formatPrice((booking.total_price || 0) / (booking.seats_booked || 1))}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              × {booking.seats_booked || 1} = {formatPrice(booking.total_price)}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Payment Status</p>
                            <Badge className={`text-xs ${booking.payment_status === 'paid' ? 'bg-emerald-500' : 'bg-orange-500'}`}>
                              {booking.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1 capitalize">
                              {booking.payment_method === 'cash' ? 'Pay at Property' : (booking.payment_method || 'N/A')}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Booking Status</p>
                            {booking.status === 'confirmed' || booking.status === 'active' ? (
                              <Badge className="bg-emerald-500 text-white text-xs"><CheckCircle2 className="h-3 w-3 mr-1 inline" /> Confirmed</Badge>
                            ) : booking.status === 'cancelled' ? (
                              <Badge className="bg-red-500 text-white text-xs"><XCircle className="h-3 w-3 mr-1 inline" /> Cancelled</Badge>
                            ) : booking.refund_granted_at ? (
                              <Badge className="bg-emerald-500 text-white text-xs"><CheckCircle2 className="h-3 w-3 mr-1 inline" /> Refund granted</Badge>
                            ) : booking.status === 'appealed' ? (
                              <Badge className="bg-yellow-500 text-white text-xs">Refund appeal pending</Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs capitalize">{booking.status || '—'}</Badge>
                            )}
                          </div>
                        </div>

                        {/* Additional Details */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                          <div className="space-y-1 p-3 bg-white dark:bg-gray-800 rounded-lg border border-teal-100 dark:border-teal-900">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Vendor</p>
                            <p className="text-sm font-semibold">{booking.vendor_name || 'Tour Operator'}</p>
                          </div>
                          <div className="space-y-1 p-3 bg-white dark:bg-gray-800 rounded-lg border border-teal-100 dark:border-teal-900">
                            <p className="text-xs font-bold text-muted-foreground uppercase">Booking ID</p>
                            <p className="text-sm font-semibold">#{booking.id}</p>
                          </div>
                        </div>

                        {/* Review Status Badge for Completed Tours */}
                        {booking.end_date && new Date(booking.end_date) <= new Date() && (
                          <div className="mb-4">
                            {bookingReviewStatuses[booking.id]?.hasReview ? (
                              <Badge className="bg-emerald-500 text-white flex items-center gap-1 w-fit">
                                <Star className="h-3 w-3 fill-white" />
                                Reviewed
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="border-yellow-500 text-yellow-600 w-fit">
                                Review Available
                              </Badge>
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-3">
                          {booking.tour_id && (
                            <Button variant="outline" asChild>
                              <Link href={`/single-tour/${booking.tour_id}`}>View Tour</Link>
                            </Button>
                          )}
                          {/* Review and Complaint buttons for completed tours */}
                          {booking.end_date && new Date(booking.end_date) <= new Date() && (
                            <>
                              {!bookingReviewStatuses[booking.id]?.hasReview ? (
                                <Button
                                  className="bg-yellow-500 hover:bg-yellow-600 text-white flex items-center gap-2"
                                  onClick={() => {
                                    setSelectedBookingForReview(booking);
                                    setReviewRating(5);
                                    setReviewComment("");
                                    setShowReviewModal(true);
                                  }}
                                >
                                  <Star className="h-4 w-4" />
                                  Write Review
                                </Button>
                              ) : (
                                <Button
                                  variant="outline"
                                  className="border-yellow-500 text-yellow-600 hover:bg-yellow-50 flex items-center gap-2"
                                  onClick={() => {
                                    const review = bookingReviewStatuses[booking.id]?.review;
                                    if (review) {
                                      toast.info(`You rated this tour ${review.rating} stars. Review: "${review.comment}"`);
                                    }
                                  }}
                                >
                                  <Edit className="h-4 w-4" />
                                  View Review
                                </Button>
                              )}
                              <Button
                                variant="outline"
                                className="text-red-600 border-red-200 hover:bg-red-50 flex items-center gap-2"
                                onClick={() => {
                                  setSelectedBookingForComplaint(booking);
                                  setComplaintSubject("");
                                  setComplaintDescription("");
                                  setShowComplaintModal(true);
                                }}
                              >
                                <AlertTriangle className="h-4 w-4" />
                                File Complaint
                              </Button>
                            </>
                          )}
                          {booking.vendor_id && booking.vendor_id > 0 && (
                            <Button
                              className="bg-teal-600 hover:bg-teal-700 flex items-center gap-2"
                              onClick={async () => {
                                try {
                                  // Use listing_id if it exists, otherwise use null for tours without listings
                                  const listingId = booking.listing_id && booking.listing_id > 0
                                    ? booking.listing_id
                                    : (booking.tour_id && booking.tour_id > 0 ? booking.tour_id : null);
                                  const vendorId = booking.vendor_id;
                                  const vendorName = booking.vendor_name || 'Tour Vendor';

                                  // Try to find existing chat
                                  const existingChat = chats.find((c: any) =>
                                    String(c.vendor_id) === String(vendorId) &&
                                    (String(c.listing_id) === String(listingId) || String(c.listing_id) === String(booking.listing_id))
                                  );

                                  if (existingChat) {
                                    // Use existing chat
                                    setChatModalData({
                                      vendorId,
                                      listingId,
                                      vendorName,
                                      chatId: existingChat.id
                                    });
                                    setShowChatModal(true);
                                  } else {
                                    // Create new chat - pass null if no valid listing_id
                                    try {
                                      const chatListingId = listingId && listingId > 0 ? listingId : null;
                                      const newChat = await api.initChat(String(vendorId), chatListingId || null);
                                      setChatModalData({
                                        vendorId,
                                        listingId,
                                        vendorName,
                                        chatId: newChat.id
                                      });
                                      setShowChatModal(true);
                                      // Refresh chats list
                                      const updatedChats = await api.getMyChats();
                                      const chatList = Array.isArray(updatedChats) ? updatedChats : [];
                                      setChats(chatList);
                                    } catch (chatError: any) {
                                      console.error("Error creating chat:", chatError);
                                      toast.error(chatError?.message || "Failed to create chat");
                                    }
                                  }
                                } catch (error: any) {
                                  console.error("Error opening chat:", error);
                                  toast.error(error?.message || "Failed to open chat");
                                }
                              }}
                            >
                              <MessageCircle className="h-4 w-4" />
                              <span className="hidden sm:inline">Contact Vendor</span>
                            </Button>
                          )}
                          {booking.status === 'confirmed' || booking.status === 'active' ? (
                            <Button variant="destructive" onClick={async () => {
                              const reason = prompt("Please provide a reason for cancellation:");
                              if (reason && reason.trim()) {
                                try {
                                  await api.cancelBooking(booking.id, { reason: reason.trim() });
                                  toast.success("Booking cancelled successfully");
                                  fetchData();
                                } catch (e: any) {
                                  toast.error(e.message || "Failed to cancel booking");
                                }
                              } else if (reason !== null) {
                                toast.error("Cancellation reason is required");
                              }
                            }}>
                              Cancel Booking
                            </Button>
                          ) : booking.status === 'cancelled' ? (
                            booking.refund_granted_at ? (
                              <Badge className="bg-emerald-500 text-white">Refund granted</Badge>
                            ) : booking.payment_status !== 'paid' ? (
                              <span className="text-sm text-muted-foreground">Not eligible for refund (unpaid booking)</span>
                            ) : (
                              <Button
                                variant="outline"
                                className="text-amber-600 border-amber-200 hover:bg-amber-50 flex items-center gap-2"
                                onClick={async () => {
                                  if (confirm("Submit an appeal for refund? An admin will review your request.")) {
                                    try {
                                      await api.appealBooking(booking.id);
                                      toast.success("Appeal submitted. We will review your refund request.");
                                      fetchData();
                                    } catch (e: any) {
                                      toast.error(e?.message || "Failed to submit appeal");
                                    }
                                  }
                                }}
                              >
                                <AlertTriangle className="h-4 w-4" />
                                Appeal for refund
                              </Button>
                            )
                          ) : booking.status === 'appealed' && !booking.refund_granted_at ? (
                            <Badge className="bg-yellow-500 text-white">Refund appeal pending</Badge>
                          ) : booking.refund_granted_at ? (
                            <Badge className="bg-emerald-500 text-white">Refund granted</Badge>
                          ) : null}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-16 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="bg-teal-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Users className="h-10 w-10 text-teal-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">No tour bookings found</h3>
                    <p className="text-muted-foreground mb-8">You haven't booked any tour seats yet. Explore amazing tours!</p>
                    <Button asChild size="lg" className="rounded-full px-8 bg-teal-600 hover:bg-teal-700">
                      <Link href="/explore-tours">Explore Tours</Link>
                    </Button>
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="my-requests" className="space-y-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">My Tour Ideas</h2>
                  <p className="text-muted-foreground text-sm mt-1">
                    Manage your custom tour requests and view vendor bids
                  </p>
                </div>
                <Link href="/create-request">
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Idea
                  </Button>
                </Link>
              </div>

              {loadingTourRequests ? (
                <div className="text-center py-20">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                  <p className="mt-4 text-muted-foreground">Loading your tour requests...</p>
                </div>
              ) : tourRequests.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-20 text-center">
                    <Navigation className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                    <h3 className="text-xl font-bold mb-2">No tour requests yet</h3>
                    <p className="text-muted-foreground mb-6">
                      Create your first custom tour idea and let vendors bid on it!
                    </p>
                    <Link href="/create-request">
                      <Button className="bg-blue-600 hover:bg-blue-700">
                        <Lightbulb className="h-4 w-4 mr-2" />
                        Create Your First Idea
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6">
                  {tourRequests.map((request: any) => (
                    <Card key={request.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-xl font-bold">{request.title}</h3>
                              <Badge
                                variant={
                                  request.status === "open"
                                    ? "default"
                                    : request.status === "in_progress"
                                      ? "secondary"
                                      : "outline"
                                }
                              >
                                {request.status}
                              </Badge>
                            </div>
                            <p className="text-muted-foreground mb-4">{request.description}</p>
                          </div>
                          <div className="flex gap-2">
                            <Link href={`/tour-request/${request.id}`}>
                              <Button variant="outline">View Details</Button>
                            </Link>
                            <Link href={`/edit-request/${request.id}`}>
                              <Button variant="outline">
                                <Edit className="h-4 w-4 mr-1" />
                                Edit
                              </Button>
                            </Link>
                          </div>
                        </div>

                        {(() => {
                          const steps = [
                            { label: "Idea Created", description: "Request published", icon: Lightbulb },
                            { label: "Bids Received", description: `${request.bid_count || 0} received`, icon: Award },
                            { label: "Bid Selected", description: "Waiting for confirm", icon: CheckCircle2 },
                            { label: "Confirmed", description: "Tour is set", icon: DollarSign }
                          ];
                          let currentStep = 0;
                          if (request.status === "open") {
                            if (request.bid_count > 0) {
                              currentStep = 1;
                            } else {
                              currentStep = 0;
                            }
                          } else if (request.status === "in_progress") {
                            currentStep = 2;
                          } else if (request.status === "closed" || request.status === "completed") {
                            currentStep = 3;
                          }
                          return (
                            <div className="mb-6 bg-gray-50/50 dark:bg-gray-900/30 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                              <BookingStepper steps={steps} currentStep={currentStep} />
                            </div>
                          );
                        })()}

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-blue-500" />
                            <div>
                              <p className="text-xs text-muted-foreground">Start</p>
                              <p className="text-sm font-semibold">{request.start_location}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-blue-500" />
                            <div>
                              <p className="text-xs text-muted-foreground">Date</p>
                              <p className="text-sm font-semibold">
                                {formatDate(request.start_date)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-blue-500" />
                            <div>
                              <p className="text-xs text-muted-foreground">People</p>
                              <p className="text-sm font-semibold">{request.number_of_people}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Navigation className="h-4 w-4 text-blue-500" />
                            <div>
                              <p className="text-xs text-muted-foreground">Bids</p>
                              <p className="text-sm font-semibold">
                                {request.bid_count || 0} received
                              </p>
                            </div>
                          </div>
                        </div>

                        {request.itinerary && Array.isArray(request.itinerary) && request.itinerary.length > 0 && (
                          <div className="mb-4 p-3 bg-muted rounded-lg">
                            <p className="text-xs font-bold text-muted-foreground mb-2">ITINERARY</p>
                            <div className="flex flex-wrap gap-2">
                              {request.itinerary.map((item: any, idx: number) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {item.location} ({item.days} day{item.days !== 1 ? "s" : ""})
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Bids Section */}
                        {request.bid_count > 0 && (
                          <div className="mt-4 pt-4 border-t">
                            <Button
                              variant="ghost"
                              className="w-full justify-between"
                              onClick={async () => {
                                if (expandedRequestId === request.id) {
                                  setExpandedRequestId(null);
                                } else {
                                  setExpandedRequestId(request.id);
                                  // Always fetch to get latest bids
                                  await fetchBidsForRequest(request.id);
                                }
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <Award className="h-4 w-4 text-blue-600" />
                                <span className="font-semibold">
                                  {request.bid_count} Bid{request.bid_count !== 1 ? "s" : ""} Received
                                </span>
                              </div>
                              {expandedRequestId === request.id ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </Button>

                            {expandedRequestId === request.id && (
                              <div className="mt-4 space-y-4">
                                {loadingBids[request.id] ? (
                                  <div className="text-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                                    <p className="text-sm text-muted-foreground mt-2">Loading bids...</p>
                                  </div>
                                ) : (requestBids[request.id] && requestBids[request.id].length > 0) ? (
                                  requestBids[request.id].map((bid: any) => (
                                    <Card
                                      key={bid.id}
                                      className={`border-2 transition-all ${bid.is_selected
                                        ? "border-green-500 bg-green-50 dark:bg-green-900/10"
                                        : "hover:border-blue-300 hover:shadow-md"
                                        }`}
                                    >
                                      <CardContent className="p-6">
                                        <div className="flex items-start justify-between mb-4">
                                          <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                              <p className="text-2xl font-bold text-blue-600">
                                                {formatPrice(bid.bid_amount)} {bid.currency}
                                              </p>
                                              {bid.is_selected && bid.status !== 'cancelled' && bid.status !== 'accepted' && (
                                                <Badge className="bg-yellow-500 text-white animate-pulse">
                                                  <Clock className="h-3 w-3 mr-1" />
                                                  Selected - Waiting for Vendor
                                                </Badge>
                                              )}
                                              {bid.is_selected && bid.status === 'accepted' && (
                                                <Badge className="bg-green-500 text-white">
                                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                                  Accepted & Confirmed
                                                </Badge>
                                              )}
                                              {bid.status === 'cancelled' && (
                                                <Badge className="bg-orange-500 text-white">
                                                  <XCircle className="h-3 w-3 mr-1" />
                                                  Cancelled by Vendor
                                                </Badge>
                                              )}
                                              {bid.status === "rejected" && (
                                                <Badge variant="destructive">Rejected</Badge>
                                              )}
                                            </div>
                                            <div className="mb-4 p-4 bg-muted rounded-lg">
                                              <p className="font-semibold mb-2 text-sm">Proposal:</p>
                                              <p className="text-sm">{bid.short_note}</p>
                                              {bid.detailed_proposal && (
                                                <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">
                                                  {bid.detailed_proposal}
                                                </p>
                                              )}
                                            </div>
                                          </div>
                                        </div>

                                        {/* Business Details */}
                                        {bid.business_id && (
                                          <div className="mt-4 pt-4 border-t">
                                            <div className="flex items-center justify-between mb-4">
                                              <div className="flex items-center gap-3">
                                                {bid.business_logo && (
                                                  <Avatar className="h-12 w-12">
                                                    <AvatarImage src={bid.business_logo} />
                                                    <AvatarFallback>
                                                      <Building2 className="h-6 w-6" />
                                                    </AvatarFallback>
                                                  </Avatar>
                                                )}
                                                <div>
                                                  <h4 className="font-bold text-lg">{bid.business_name}</h4>
                                                  {bid.business_type && (
                                                    <Badge variant="outline" className="text-xs mt-1">
                                                      {bid.business_type}
                                                    </Badge>
                                                  )}
                                                </div>
                                              </div>
                                              <div className="flex gap-3 mt-4 md:mt-0">
                                                <Button
                                                  size="sm"
                                                  className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    e.preventDefault();
                                                    // Cast to string for vendorId, pass null for listingId (as it's a custom request), and ensure name is string
                                                    openChat(
                                                      String(bid.business_id),
                                                      null,
                                                      bid.business_name || 'Vendor',
                                                      bid.business_logo || undefined
                                                    );
                                                  }}
                                                >
                                                  <MessageCircle className="h-4 w-4 mr-2" />
                                                  Chat with Vendor
                                                </Button>
                                                <Button
                                                  variant="outline"
                                                  size="sm"
                                                  className="border-blue-200 hover:bg-blue-50 text-blue-700"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    e.preventDefault();
                                                    if (bid.tour_id) {
                                                      router.push(`/single-tour/${bid.tour_id}`);
                                                    } else if (bid.listing_id) {
                                                      router.push(`/singleProduct/${bid.listing_id}`);
                                                    } else {
                                                      setSelectedBidForDetails(bid);
                                                      setShowBidDetailsModal(true);
                                                    }
                                                  }}
                                                >
                                                  <Eye className="h-4 w-4 mr-2" />
                                                  View Details
                                                </Button>
                                              </div>
                                            </div>

                                            {/* Business Quick Info */}
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                                              {bid.business_city && (
                                                <div className="flex items-center gap-2">
                                                  <MapPin className="h-4 w-4 text-muted-foreground" />
                                                  <span className="text-muted-foreground">{bid.business_city}</span>
                                                </div>
                                              )}
                                              {bid.business_phone && (
                                                <div className="flex items-center gap-2">
                                                  <Phone className="h-4 w-4 text-muted-foreground" />
                                                  <span className="text-muted-foreground">{bid.business_phone}</span>
                                                </div>
                                              )}
                                              {bid.business_email && (
                                                <div className="flex items-center gap-2">
                                                  <Mail className="h-4 w-4 text-muted-foreground" />
                                                  <span className="text-muted-foreground truncate">{bid.business_email}</span>
                                                </div>
                                              )}
                                            </div>

                                            {/* Clickable Card Hint */}
                                            <div className="mt-3 text-xs text-center text-blue-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                              Click to view full details
                                            </div>
                                          </div>
                                        )}

                                        {/* Selected Bid Status Info */}
                                        {bid.is_selected && bid.status !== 'cancelled' && bid.status !== 'accepted' && (
                                          <div className="mt-4 mb-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                                            <div className="flex items-start gap-2">
                                              <Clock className="h-4 w-4 text-yellow-600 mt-0.5" />
                                              <div className="flex-1">
                                                <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-200">
                                                  ✅ Bid Selected - Waiting for Vendor Acceptance
                                                </p>
                                                <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                                                  You've selected this bid. The vendor needs to accept it to confirm your booking.
                                                  You'll be notified once they respond. Check your "Bookings" tab to see the pending booking.
                                                </p>
                                                {bid.booking_status && (
                                                  <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                                                    Booking Status: <span className="font-semibold capitalize">{bid.booking_status}</span>
                                                  </p>
                                                )}
                                              </div>
                                            </div>
                                          </div>
                                        )}

                                        {bid.is_selected && bid.status === 'accepted' && (
                                          <div className="mt-4 mb-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                                            <div className="flex items-start gap-2">
                                              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                                              <div className="flex-1">
                                                <p className="text-sm font-semibold text-green-800 dark:text-green-200">
                                                  🎉 Booking Confirmed!
                                                </p>
                                                <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                                                  The vendor has accepted your bid. Your booking is now confirmed.
                                                  Check your "Bookings" tab for complete details.
                                                </p>
                                              </div>
                                            </div>
                                          </div>
                                        )}

                                        {bid.cancel_reason && (
                                          <div className="mt-4 mb-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                            <p className="text-xs font-semibold text-red-700 dark:text-red-300 mb-1 flex items-center gap-1">
                                              <AlertTriangle className="h-3 w-3" />
                                              Cancellation Reason:
                                            </p>
                                            <p className="text-xs text-red-600 dark:text-red-400 whitespace-pre-wrap">{bid.cancel_reason}</p>
                                            {bid.cancelled_at && (
                                              <p className="text-xs text-red-500 dark:text-red-500 mt-1">
                                                Cancelled on {format(new Date(bid.cancelled_at), "MMM dd, yyyy 'at' h:mm a")}
                                              </p>
                                            )}
                                            <p className="text-xs text-red-600 dark:text-red-400 mt-2 font-semibold">
                                              💡 You can now select another bid for this request.
                                            </p>
                                          </div>
                                        )}

                                        {/* Actions */}
                                        <div className="flex items-center justify-between pt-4 mt-4 border-t">
                                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <Clock className="h-3 w-3" />
                                            <span>
                                              Submitted {format(new Date(bid.created_at), "MMM dd, yyyy 'at' h:mm a")}
                                            </span>
                                          </div>
                                          <div className="flex gap-2">
                                            {(() => {
                                              // Allow selection if request is open and bid is not selected or is cancelled
                                              const canSelect = request.status === "open" && (!bid.is_selected || bid.status === 'cancelled');
                                              if (!canSelect) {
                                                console.log('Cannot select bid:', {
                                                  requestId: request.id,
                                                  requestStatus: request.status,
                                                  bidId: bid.id,
                                                  isSelected: bid.is_selected,
                                                  bidStatus: bid.status
                                                });
                                              }
                                              return canSelect;
                                            })() && (
                                                <Button
                                                  size="sm"
                                                  disabled={actionLoading === `select-bid-${bid.id}`}
                                                  onClick={async () => {
                                                    if (confirm(`Select this bid for ${formatPrice(bid.bid_amount)} ${bid.currency}? This will create a booking.`)) {
                                                      setActionLoading(`select-bid-${bid.id}`);
                                                      try {
                                                        console.log('Selecting bid:', { requestId: request.id, bidId: bid.id });
                                                        const result = await api.selectBid(request.id, bid.id);
                                                        console.log('Bid selection result:', result);
                                                        // Show confirmation modal with booking details
                                                        setConfirmedBooking({
                                                          ...result.booking,
                                                          bid: result.bid,
                                                          request: request
                                                        });
                                                        setShowBookingConfirmation(true);
                                                        toast.success("Bid selected! Booking created.");
                                                        fetchTourRequests();
                                                        fetchBidsForRequest(request.id);
                                                        fetchData(); // Refresh bookings
                                                      } catch (error: any) {
                                                        console.error('Error selecting bid:', error);
                                                        console.error('Error details:', {
                                                          message: error?.message,
                                                          status: error?.status,
                                                          body: error?.body,
                                                          responseText: error?.responseText
                                                        });
                                                        toast.error(error?.message || error?.body?.message || "Failed to select bid");
                                                      } finally {
                                                        setActionLoading(null);
                                                      }
                                                    }
                                                  }}
                                                  className="bg-green-600 hover:bg-green-700"
                                                >
                                                  {actionLoading === `select-bid-${bid.id}` ? (
                                                    <>
                                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                      Selecting...
                                                    </>
                                                  ) : (
                                                    <>
                                                      <CheckCircle2 className="h-4 w-4 mr-2" />
                                                      Select Bid
                                                    </>
                                                  )}
                                                </Button>
                                              )}
                                            {user && bid.vendor_id && (
                                              <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={async () => {
                                                  try {
                                                    await api.initChat(
                                                      String(bid.vendor_id),
                                                      null,
                                                      request.id
                                                    );
                                                    await openChat(
                                                      String(bid.vendor_id),
                                                      null,
                                                      bid.vendor_name || "Vendor",
                                                      bid.vendor_avatar
                                                    );
                                                  } catch (error: any) {
                                                    console.error("Failed to open chat:", error);
                                                    toast.error(error?.message || "Failed to start chat");
                                                  }
                                                }}
                                              >
                                                <MessageCircle className="h-4 w-4 mr-2" />
                                                Chat
                                              </Button>
                                            )}
                                          </div>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  ))
                                ) : (
                                  <div className="text-center py-8 text-muted-foreground">
                                    <Award className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                    <p className="font-semibold">No bids received yet</p>
                                    <p className="text-sm mt-1">Vendors can submit bids for your tour request</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-4 border-t">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>
                              Created {formatDate(request.created_at)}
                            </span>
                            {request.selected_bid_count > 0 && (
                              <Badge className="bg-green-500">
                                Bid Selected
                              </Badge>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                if (confirm("Close this request? It will stop accepting new bids.")) {
                                  try {
                                    await api.updateTourRequestStatus(request.id, "closed");
                                    toast.success("Request closed");
                                    fetchTourRequests();
                                  } catch (error: any) {
                                    toast.error(error?.message || "Failed to close request");
                                  }
                                }
                              }}
                            >
                              Close Request
                            </Button>
                            <Link href={`/tour-request/${request.id}`}>
                              <Button size="sm" variant="outline">
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="requests" className="space-y-6">
              {requests.length > 0 ? (
                <div className="grid gap-6">
                  {requests.map(request => (
                    <Card key={request.id} className="overflow-hidden border-2 border-gray-100 hover:border-blue-100 transition-colors">
                      <CardContent className="p-0">
                        <div className="flex flex-col lg:flex-row">
                          <div className="w-full lg:w-1/4 h-48 lg:h-auto">
                            <img
                              src={request.images?.[0] || '/placeholder-listing.jpg'}
                              alt={request.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 p-6">
                            <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
                              <div>
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100">
                                    {request.business_type}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">Requested on {formatDate(request.created_at)}</span>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">{request.title}</h3>
                              </div>

                              <div className="flex flex-col md:items-end">
                                <span className="text-sm text-muted-foreground">Original Price</span>
                                <span className="text-lg font-bold line-through text-gray-400">{formatPrice(request.original_price)}</span>
                              </div>
                            </div>

                            {(() => {
                              const steps = [
                                { label: "Inquiry Sent", description: "Request initiated", icon: MessageSquare },
                                { label: "Awaiting Offer", description: "Pending review", icon: Clock },
                                { label: "Offer Received", description: "Special offer ready", icon: Sparkles },
                                { label: "Confirmed", description: "Booking confirmed", icon: CheckCircle2 }
                              ];
                              let currentStep = 1;
                              if (request.offer_status === "accepted") {
                                currentStep = 3;
                              } else if (request.offer_status === "responded") {
                                currentStep = 2;
                              } else if (request.offer_status === "cancelled") {
                                currentStep = 1;
                              }
                              return (
                                <div className="mb-6 bg-gray-50/50 dark:bg-gray-900/30 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                                  <BookingStepper steps={steps} currentStep={currentStep} />
                                </div>
                              );
                            })()}

                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-blue-500" />
                                <span className="text-sm font-medium">{formatDate(request.requested_start)} - {formatDate(request.requested_end)}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-blue-500" />
                                <span className="text-sm font-medium">{request.quantity} Guests</span>
                              </div>
                            </div>

                            {request.user_message && (
                              <div className="flex gap-2 p-3 bg-gray-50 rounded-lg mb-6">
                                <MessageSquare className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
                                <p className="text-sm text-gray-600 italic">"{request.user_message}"</p>
                              </div>
                            )}

                            {/* Offer Section */}
                            <div className="mt-6 pt-6 border-t border-dashed">
                              {request.offer_status === 'responded' && request.offer_id ? (
                                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex flex-col md:flex-row items-center justify-between gap-6">
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-blue-700">
                                      <CheckCircle2 className="h-5 w-5" />
                                      <span className="font-bold">Special Offer Received!</span>
                                    </div>
                                    <p className="text-sm text-blue-600">{request.offer_message || "The vendor has sent you a personalized offer."}</p>
                                  </div>
                                  <div className="flex items-center gap-6">
                                    <div className="text-right">
                                      <p className="text-xs text-blue-600 uppercase font-bold">New Price</p>
                                      <p className="text-3xl font-black text-blue-700">{formatPrice(request.offered_price)}</p>
                                      <p className="text-xs text-blue-400 mt-1">
                                        {formatPrice(request.original_price)} / {request.price_unit || 'unit'}
                                        {' × '}{request.quantity || 1} guest{(request.quantity || 1) !== 1 ? 's' : ''}
                                        {request.requested_start && request.requested_end && (
                                          ` × ${Math.max(1, differenceInDays(new Date(request.requested_end), new Date(request.requested_start)) + 1)} day${Math.max(1, differenceInDays(new Date(request.requested_end), new Date(request.requested_start)) + 1) !== 1 ? 's' : ''}`
                                        )}
                                      </p>
                                    </div>
                                    <Button
                                      size="lg"
                                      className="bg-blue-600 hover:bg-blue-700 shadow-lg px-8"
                                      onClick={() => openPaymentModal(request.offer_id)}
                                      disabled={actionLoading === request.offer_id}
                                    >
                                      {actionLoading === request.offer_id ? (
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                      ) : (
                                        "Accept Special Offer"
                                      )}
                                    </Button>
                                  </div>
                                </div>
                              ) : request.offer_status === 'accepted' ? (
                                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex items-center gap-3">
                                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                  <span className="font-bold text-emerald-800 text-sm">Offer accepted and booking confirmed!</span>
                                </div>
                              ) : request.offer_status === 'cancelled' ? (
                                <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-center gap-3">
                                  <Clock className="h-5 w-5 text-red-600" />
                                  <span className="font-bold text-red-800 text-sm">This offer has been cancelled.</span>
                                </div>
                              ) : (
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center gap-3">
                                  <Clock className="h-5 w-5 text-gray-400" />
                                  <div>
                                    <p className="text-sm font-semibold text-gray-700">Waiting for vendor response...</p>
                                    <p className="text-xs text-gray-500">The vendor will review your request and send a custom offer soon.</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-16 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="bg-gray-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <MessageSquare className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">No requests yet</h3>
                    <p className="text-muted-foreground mb-8">Requests for special offers will appear here once you send them from a listing page.</p>
                    <Button asChild variant="outline">
                      <Link href="/">Browse Listings</Link>
                    </Button>
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="messages" className="bg-white dark:bg-gray-950 rounded-2xl border shadow-sm overflow-hidden h-[650px]">
              <div className="flex h-full">
                {/* Sidebar: Chat List */}
                <div className="w-full md:w-96 border-r flex flex-col bg-muted/5">
                  <div className="p-5 border-b bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-lg flex items-center gap-2">
                          <MessageCircle className="h-5 w-5 text-blue-600" />
                          Conversations
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1">{chats.length} active chat{chats.length !== 1 ? 's' : ''}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {chats.some(c => c.unread_count > 0) && (
                          <Badge className="bg-blue-600">
                            {chats.reduce((sum, c) => sum + (c.unread_count || 0), 0)} new
                          </Badge>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={async () => {
                            await fetchChatsOnly();
                            toast.success("Messages refreshed");
                          }}
                          title="Refresh messages"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    {loading && chats.length === 0 ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    ) : chats.length > 0 ? (
                      <div className="divide-y divide-muted/50">
                        {chats.map((chat, index) => (
                          <div
                            key={`chat-${chat.id}-${chat.vendor_id}-${index}`}
                            className={`p-4 flex items-center gap-3 cursor-pointer transition-all hover:bg-blue-50 dark:hover:bg-blue-950/20 relative group border-l-4 ${selectedChat?.id === chat.id
                              ? 'bg-blue-50 dark:bg-blue-950/20 border-blue-600'
                              : 'border-transparent hover:border-blue-200'
                              }`}
                            onClick={() => setSelectedChat(chat)}
                          >
                            <div className="relative">
                              <Avatar className="h-14 w-14 border-2 border-white shadow-sm shrink-0">
                                <AvatarImage src={chat.vendor_image} />
                                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white font-bold">
                                  {chat.vendor_name?.[0]}
                                </AvatarFallback>
                              </Avatar>
                              {chat.unread_count > 0 && (
                                <span className="absolute -top-1 -right-1 h-5 w-5 bg-blue-600 rounded-full text-[10px] font-bold flex items-center justify-center text-white">
                                  {chat.unread_count}
                                </span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0 pr-8">
                              <div className="flex items-center justify-between mb-1">
                                <h4 className="font-bold text-sm truncate">{chat.vendor_name}</h4>
                                {chat.last_message_time && (
                                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                                    {new Date(chat.last_message_time).toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground truncate mb-1">{chat.listing_title}</p>
                              {chat.last_message && (
                                <p className="text-xs text-gray-600 dark:text-gray-400 truncate italic">
                                  "{chat.last_message}"
                                </p>
                              )}
                            </div>

                            <Button
                              variant="ghost"
                              size="icon"
                              className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 h-8 w-8 text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-all rounded-full"
                              onClick={(e) => handleDeleteChat(chat.id, e)}
                              disabled={deletingChat === chat.id}
                            >
                              {deletingChat === chat.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center p-8 text-center h-full">
                        <div className="bg-blue-50 dark:bg-blue-950/20 h-20 w-20 rounded-full flex items-center justify-center mb-4">
                          <MessageCircle className="h-10 w-10 text-blue-500" />
                        </div>
                        <h4 className="font-bold text-lg mb-2">No Messages Yet</h4>
                        <p className="text-sm text-muted-foreground max-w-xs">
                          Start a conversation with vendors to discuss your bookings and get personalized offers.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Main: Single chat view */}
                <div className="flex-1 flex flex-col bg-white dark:bg-gray-950">
                  {selectedChat ? (
                    <div className="flex flex-col h-full">
                      {/* Chat Header */}
                      <div className="p-4 border-b flex items-center justify-between bg-card shrink-0">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border">
                            <AvatarImage src={selectedChat.vendor_image} />
                            <AvatarFallback>{selectedChat.vendor_name?.[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-bold text-sm">{selectedChat.vendor_name}</h3>
                            <p className="text-xs text-muted-foreground">{selectedChat.listing_title}</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/singleProduct/${selectedChat.listing_id}`}>
                            View Listing
                          </Link>
                        </Button>
                      </div>

                      {/* Chat View Component */}
                      <div className="flex-1 overflow-hidden">
                        <ChatView
                          chatId={selectedChat.id}
                          recipientName={selectedChat.vendor_name}
                          recipientImage={selectedChat.vendor_image}
                          businessIsBlocked={selectedChat.business_is_blocked}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-muted/5">
                      <div className="bg-card w-20 h-20 rounded-3xl flex items-center justify-center shadow-sm mb-6">
                        <MessageCircle className="h-10 w-10 text-primary opacity-20" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Select a conversation</h3>
                      <p className="text-muted-foreground max-w-sm">Choose a chat from the sidebar to view your message history and continue the conversation.</p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Payment Selection Modal */}
      <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Complete Your Booking</DialogTitle>
            <DialogDescription>
              Select your preferred payment method to confirm the booking.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 mt-6">
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center gap-2 hover:border-blue-500 hover:bg-blue-50"
              onClick={() => selectedOffer && handleAcceptOffer(selectedOffer, 'cash')}
              disabled={!!actionLoading}
            >
              <div className="bg-emerald-100 p-2 rounded-full">
                <DollarSign className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="text-center">
                <p className="font-bold">Pay at Property (Cash)</p>
                <p className="text-xs text-muted-foreground">Pay on arrival/delivery</p>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center gap-2 opacity-60 grayscale cursor-not-allowed"
              disabled={true}
            >
              <div className="bg-blue-100 p-2 rounded-full">
                <CreditCard className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-center">
                <p className="font-bold">Pay by Card (Coming Soon)</p>
                <p className="text-xs text-muted-foreground">Government approval pending</p>
              </div>
            </Button>
          </div>

          <div className="mt-4 text-center">
            <p className="text-xs text-muted-foreground">
              By confirming, you agree to our terms and conditions.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Chat Modal for Tour Bookings */}
      <Dialog open={showChatModal} onOpenChange={setShowChatModal}>
        <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border-2 border-teal-200">
                  <AvatarFallback className="bg-teal-100 text-teal-700 font-bold">
                    {chatModalData?.vendorName?.[0]?.toUpperCase() || 'V'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <DialogTitle className="text-lg font-bold">
                    {chatModalData?.vendorName || 'Vendor'}
                  </DialogTitle>
                  <DialogDescription className="text-sm">
                    Chat about your tour booking
                  </DialogDescription>
                </div>
              </div>
              {chatModalData?.listingId && chatModalData.listingId > 0 && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/single-tour/${chatModalData.listingId}`}>
                    View Tour
                  </Link>
                </Button>
              )}
            </div>
          </DialogHeader>

          {chatModalData && (
            <div className="flex-1 overflow-hidden min-h-0">
              {chatModalData.chatId ? (
                <ChatView
                  chatId={chatModalData.chatId}
                  recipientName={chatModalData.vendorName}
                  recipientImage={undefined}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <div className="bg-teal-50 dark:bg-teal-900/20 h-20 w-20 rounded-full flex items-center justify-center mb-4">
                    <MessageCircle className="h-10 w-10 text-teal-600" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Starting Conversation</h3>
                  <p className="text-muted-foreground mb-6">
                    Your chat with {chatModalData.vendorName} is being set up...
                  </p>
                  <Button
                    onClick={async () => {
                      try {
                        const chatListingId = chatModalData.listingId && chatModalData.listingId > 0
                          ? chatModalData.listingId
                          : null;
                        const newChat = await api.initChat(
                          String(chatModalData.vendorId),
                          chatListingId
                        );
                        setChatModalData({
                          ...chatModalData,
                          chatId: newChat.id
                        });
                        // Refresh chats
                        const updatedChats = await api.getMyChats();
                        const chatList = Array.isArray(updatedChats) ? updatedChats : [];
                        setChats(chatList);
                      } catch (error: any) {
                        toast.error(error?.message || "Failed to start chat");
                      }
                    }}
                    className="bg-teal-600 hover:bg-teal-700"
                  >
                    Start Chat
                  </Button>
                </div>
              )}
            </div>
          )}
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
              Report an issue with your tour booking. Our admin team will review your complaint.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedBookingForComplaint && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium">Booking Details</p>
                <p className="text-sm text-muted-foreground">
                  {selectedBookingForComplaint.listing_title || 'Tour Booking'} - Booking #{selectedBookingForComplaint.id}
                </p>
              </div>
            )}
            <div>
              <label className="text-sm font-medium">Subject</label>
              <input
                type="text"
                placeholder="Brief description of the issue"
                value={complaintSubject}
                onChange={(e) => setComplaintSubject(e.target.value)}
                className="w-full mt-2 p-2 border rounded-md"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <textarea
                placeholder="Please provide detailed information about your complaint..."
                value={complaintDescription}
                onChange={(e) => setComplaintDescription(e.target.value)}
                rows={6}
                className="w-full mt-2 p-2 border rounded-md"
              />
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setShowComplaintModal(false);
                  setComplaintSubject("");
                  setComplaintDescription("");
                  setSelectedBookingForComplaint(null);
                }}
                disabled={submittingComplaint}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700"
                onClick={async () => {
                  if (!complaintSubject.trim() || !complaintDescription.trim()) {
                    toast.error("Please fill in all fields");
                    return;
                  }

                  setSubmittingComplaint(true);
                  try {
                    await api.createComplaint({
                      tourId: selectedBookingForComplaint?.tour_id?.toString(),
                      bookingId: selectedBookingForComplaint?.id?.toString(),
                      complaintType: 'tour',
                      subject: complaintSubject.trim(),
                      description: complaintDescription.trim(),
                    });
                    toast.success("Complaint submitted successfully! Admin will review it soon.");
                    setShowComplaintModal(false);
                    setComplaintSubject("");
                    setComplaintDescription("");
                    setSelectedBookingForComplaint(null);
                  } catch (err: any) {
                    console.error("Complaint submission error:", err);
                    toast.error(err.message || "Failed to submit complaint");
                  } finally {
                    setSubmittingComplaint(false);
                  }
                }}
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

      {/* Review Modal for Tour Bookings */}
      <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
              Write a Review
            </DialogTitle>
            <DialogDescription>
              Share your experience with this tour. Your review helps other travelers.
            </DialogDescription>
          </DialogHeader>
          {selectedBookingForReview && (
            <div className="space-y-4">
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium">Booking Details</p>
                <p className="text-sm text-muted-foreground">
                  {selectedBookingForReview.listing_title || 'Tour Booking'} - Booking #{selectedBookingForReview.id}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Tour Date: {selectedBookingForReview.tour_end_date ? formatDate(selectedBookingForReview.tour_end_date) : formatDate(selectedBookingForReview.end_date)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setReviewRating(rating)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-8 w-8 ${rating <= reviewRating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground"
                          }`}
                      />
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {reviewRating === 5 ? "Excellent" : reviewRating === 4 ? "Very Good" : reviewRating === 3 ? "Good" : reviewRating === 2 ? "Fair" : "Poor"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Your Review</label>
                <textarea
                  placeholder="Share your experience... What did you like? What could be improved?"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={6}
                  className="w-full p-3 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {reviewComment.length} characters
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setShowReviewModal(false);
                    setReviewComment("");
                    setReviewRating(5);
                    setSelectedBookingForReview(null);
                  }}
                  disabled={submittingReview}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600"
                  onClick={async () => {
                    if (!selectedBookingForReview || !reviewComment.trim()) {
                      toast.error("Please enter a review comment");
                      return;
                    }

                    setSubmittingReview(true);
                    try {
                      await api.addReview({
                        tourId: selectedBookingForReview.tour_id?.toString(),
                        bookingId: selectedBookingForReview.id.toString(),
                        rating: reviewRating,
                        comment: reviewComment.trim(),
                      });
                      toast.success("Review submitted successfully! Thank you for your feedback.");
                      setShowReviewModal(false);
                      setReviewComment("");
                      setReviewRating(5);
                      setSelectedBookingForReview(null);
                      // Refresh data to update review status
                      fetchData();
                    } catch (err: any) {
                      console.error("Review submission error:", err);
                      toast.error(err.message || "Failed to submit review");
                    } finally {
                      setSubmittingReview(false);
                    }
                  }}
                  disabled={submittingReview || !reviewComment.trim()}
                >
                  {submittingReview ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Star className="h-4 w-4 mr-2" />
                      Submit Review
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Business Details Modal */}
      <Dialog open={showBidDetailsModal} onOpenChange={setShowBidDetailsModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold flex items-center gap-2">
              <Building2 className="h-6 w-6 text-blue-600" />
              {selectedBidForDetails?.business_name || "Business Details"}
            </DialogTitle>
            <DialogDescription>
              Complete information about the business that submitted this bid
            </DialogDescription>
          </DialogHeader>

          {selectedBidForDetails && selectedBidForDetails.business_id && (
            <div className="space-y-6 mt-4">
              {/* Business Header */}
              <div className="flex items-start gap-4 pb-6 border-b">
                {selectedBidForDetails.business_logo && (
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={selectedBidForDetails.business_logo} />
                    <AvatarFallback>
                      <Building2 className="h-10 w-10" />
                    </AvatarFallback>
                  </Avatar>
                )}
                <div className="flex-1">
                  <h3 className="text-2xl font-bold mb-2">{selectedBidForDetails.business_name}</h3>
                  {selectedBidForDetails.business_type && (
                    <Badge variant="outline" className="mb-2">
                      {selectedBidForDetails.business_type}
                    </Badge>
                  )}
                  {selectedBidForDetails.business_description && (
                    <p className="text-muted-foreground mt-2">{selectedBidForDetails.business_description}</p>
                  )}
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedBidForDetails.business_address && (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-blue-600" />
                      <Label className="text-xs font-semibold">Address</Label>
                    </div>
                    <p className="text-sm">{selectedBidForDetails.business_address}</p>
                    {selectedBidForDetails.business_city && (
                      <p className="text-sm text-muted-foreground mt-1">{selectedBidForDetails.business_city}</p>
                    )}
                  </div>
                )}

                {selectedBidForDetails.business_phone && (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Phone className="h-4 w-4 text-blue-600" />
                      <Label className="text-xs font-semibold">Phone</Label>
                    </div>
                    <a
                      href={`tel:${selectedBidForDetails.business_phone}`}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {selectedBidForDetails.business_phone}
                    </a>
                  </div>
                )}

                {selectedBidForDetails.business_email && (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Mail className="h-4 w-4 text-blue-600" />
                      <Label className="text-xs font-semibold">Email</Label>
                    </div>
                    <a
                      href={`mailto:${selectedBidForDetails.business_email}`}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {selectedBidForDetails.business_email}
                    </a>
                  </div>
                )}

              </div>

              {/* Bid Information */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground">Bid Amount</Label>
                    <p className="text-3xl font-bold text-blue-600">
                      {formatPrice(selectedBidForDetails.bid_amount)} {selectedBidForDetails.currency}
                    </p>
                  </div>
                  {selectedBidForDetails.is_selected && (
                    <Badge className="bg-green-500">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Selected
                    </Badge>
                  )}
                </div>
                <div className="space-y-2">
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground">Short Note</Label>
                    <p className="text-sm mt-1">{selectedBidForDetails.short_note}</p>
                  </div>
                  {selectedBidForDetails.detailed_proposal && (
                    <div>
                      <Label className="text-xs font-semibold text-muted-foreground">Detailed Proposal</Label>
                      <p className="text-sm mt-1 whitespace-pre-wrap">{selectedBidForDetails.detailed_proposal}</p>
                    </div>
                  )}

                  {/* Selected Bid Status Info */}
                  {selectedBidForDetails.is_selected && selectedBidForDetails.status !== 'cancelled' && selectedBidForDetails.status !== 'accepted' && (
                    <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                      <div className="flex items-start gap-2">
                        <Clock className="h-4 w-4 text-yellow-600 mt-0.5" />
                        <div className="flex-1">
                          <Label className="text-xs font-semibold text-yellow-800 dark:text-yellow-200">
                            Bid Selected - Waiting for Vendor Acceptance
                          </Label>
                          <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                            You've selected this bid. The vendor needs to accept it to confirm your booking.
                            You'll be notified once they respond.
                          </p>
                          {selectedBidForDetails.booking_status && (
                            <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                              Booking Status: <span className="font-semibold capitalize">{selectedBidForDetails.booking_status}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedBidForDetails.is_selected && selectedBidForDetails.status === 'accepted' && (
                    <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                        <div className="flex-1">
                          <Label className="text-xs font-semibold text-green-800 dark:text-green-200">
                            ✅ Booking Confirmed!
                          </Label>
                          <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                            The vendor has accepted your bid. Your booking is now confirmed.
                            Check your "Bookings" tab for details.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedBidForDetails.cancel_reason && (
                    <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <Label className="text-xs font-semibold text-red-700 dark:text-red-300 mb-1 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Cancellation Reason:
                      </Label>
                      <p className="text-sm text-red-600 dark:text-red-400 whitespace-pre-wrap">{selectedBidForDetails.cancel_reason}</p>
                      {selectedBidForDetails.cancelled_at && (
                        <p className="text-xs text-red-500 dark:text-red-500 mt-1">
                          Cancelled on {format(new Date(selectedBidForDetails.cancelled_at), "MMM dd, yyyy 'at' h:mm a")}
                        </p>
                      )}
                      <p className="text-xs text-red-600 dark:text-red-400 mt-2 font-semibold">
                        You can now select another bid for this request.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Vendor Information */}
              <div className="p-4 bg-muted rounded-lg">
                <Label className="text-xs font-semibold text-muted-foreground mb-2 block">Vendor Contact</Label>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={selectedBidForDetails.vendor_avatar} />
                    <AvatarFallback>{selectedBidForDetails.vendor_name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{selectedBidForDetails.vendor_name}</p>
                    {selectedBidForDetails.vendor_email && (
                      <p className="text-sm text-muted-foreground">{selectedBidForDetails.vendor_email}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t">
                {(() => {
                  const relatedRequest = tourRequests.find((r: any) => r.id === selectedBidForDetails.tour_request_id);
                  // Allow selection if request is open and bid is not selected or is cancelled
                  const canSelect = relatedRequest?.status === "open" && (!selectedBidForDetails.is_selected || selectedBidForDetails.status === 'cancelled');
                  console.log('Bid selection check in modal:', {
                    requestId: selectedBidForDetails.tour_request_id,
                    requestStatus: relatedRequest?.status,
                    isSelected: selectedBidForDetails.is_selected,
                    bidStatus: selectedBidForDetails.status,
                    canSelect
                  });
                  return canSelect;
                })() && (
                    <Button
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      onClick={async () => {
                        if (confirm(`Select this bid for ${formatPrice(selectedBidForDetails.bid_amount)} ${selectedBidForDetails.currency}? This will create a booking.`)) {
                          setActionLoading(`select-bid-modal-${selectedBidForDetails.id}`);
                          try {
                            console.log('Selecting bid from modal:', {
                              requestId: selectedBidForDetails.tour_request_id,
                              bidId: selectedBidForDetails.id
                            });
                            const result = await api.selectBid(selectedBidForDetails.tour_request_id, selectedBidForDetails.id);
                            console.log('Bid selection result:', result);
                            // Find the related request
                            const relatedRequest = tourRequests.find((r: any) => r.id === selectedBidForDetails.tour_request_id) || null;
                            // Show confirmation modal
                            setConfirmedBooking({
                              ...result.booking,
                              bid: result.bid,
                              request: relatedRequest || { id: selectedBidForDetails.tour_request_id }
                            });
                            setShowBookingConfirmation(true);
                            setShowBidDetailsModal(false);
                            toast.success("Bid selected! Booking created.");
                            fetchTourRequests();
                            if (expandedRequestId) {
                              fetchBidsForRequest(expandedRequestId);
                            }
                            fetchData(); // Refresh bookings
                          } catch (error: any) {
                            console.error('Error selecting bid from modal:', error);
                            console.error('Error details:', {
                              message: error?.message,
                              status: error?.status,
                              body: error?.body,
                              responseText: error?.responseText
                            });
                            toast.error(error?.message || error?.body?.message || "Failed to select bid");
                          } finally {
                            setActionLoading(null);
                          }
                        }
                      }}
                      disabled={actionLoading === `select-bid-modal-${selectedBidForDetails.id}`}
                    >
                      {actionLoading === `select-bid-modal-${selectedBidForDetails.id}` ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Selecting...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Select This Bid
                        </>
                      )}
                    </Button>
                  )}
                {user && selectedBidForDetails.vendor_id && (
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={async () => {
                      try {
                        await api.initChat(
                          String(selectedBidForDetails.vendor_id),
                          null,
                          selectedBidForDetails.tour_request_id
                        );
                        await openChat(
                          String(selectedBidForDetails.vendor_id),
                          null,
                          selectedBidForDetails.vendor_name || "Vendor",
                          selectedBidForDetails.vendor_avatar
                        );
                        setShowBidDetailsModal(false);
                      } catch (error: any) {
                        console.error("Failed to open chat:", error);
                        toast.error(error?.message || "Failed to start chat");
                      }
                    }}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Chat with Vendor
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => setShowBidDetailsModal(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Booking Confirmation Modal */}
      <Dialog open={showBookingConfirmation} onOpenChange={setShowBookingConfirmation}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {confirmedBooking && (
            <div className="space-y-6">
              {/* Success Header */}
              <div className="text-center py-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border-2 border-green-200 dark:border-green-800">
                <div className="flex justify-center mb-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-75"></div>
                    <div className="relative bg-green-500 rounded-full p-4">
                      <PartyPopper className="h-12 w-12 text-white" />
                    </div>
                  </div>
                </div>
                <h2 className="text-3xl font-bold text-green-700 dark:text-green-300 mb-2 flex items-center justify-center gap-2">
                  <Sparkles className="h-6 w-6" />
                  Booking Confirmed!
                </h2>
                <p className="text-green-600 dark:text-green-400 font-medium">
                  Your tour request has been successfully booked
                </p>
              </div>

              {/* Booking Details */}
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    Booking Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">Booking ID</p>
                      <p className="text-lg font-bold">#{confirmedBooking.id}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">Total Amount</p>
                      <p className="text-2xl font-bold text-green-600">
                        {formatPrice(confirmedBooking.total_price)} {confirmedBooking.currency || 'USD'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">Start Date</p>
                      <p className="font-semibold flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {formatDate(confirmedBooking.start_date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">End Date</p>
                      <p className="font-semibold flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {confirmedBooking.end_date ? formatDate(confirmedBooking.end_date) : formatDate(confirmedBooking.start_date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">Number of People</p>
                      <p className="font-semibold flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        {(() => {
                          if (confirmedBooking.guests && typeof confirmedBooking.guests === 'object' && confirmedBooking.guests.total) {
                            return confirmedBooking.guests.total;
                          }
                          return confirmedBooking.request?.number_of_people || 1;
                        })()} People
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">Status</p>
                      <Badge className="bg-green-500 text-white">Confirmed</Badge>
                    </div>
                  </div>
                </div>

                {/* Tour Request Info */}
                {confirmedBooking.request && (
                  <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-xl border">
                    <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-yellow-500" />
                      Your Tour Request
                    </h3>
                    <p className="font-semibold text-lg mb-2">{confirmedBooking.request.title}</p>
                    <div className="space-y-2 text-sm">
                      {confirmedBooking.request.start_location && (
                        <p className="flex items-center gap-2">
                          <Navigation className="h-4 w-4 text-blue-500" />
                          <span className="font-semibold">From:</span> {confirmedBooking.request.start_location}
                        </p>
                      )}
                      {confirmedBooking.request.end_location && (
                        <p className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-green-500" />
                          <span className="font-semibold">To:</span> {confirmedBooking.request.end_location}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Selected Bid Info */}
                {confirmedBooking.bid && (
                  <div className="bg-teal-50 dark:bg-teal-900/20 p-6 rounded-xl border border-teal-200 dark:border-teal-800">
                    <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                      <Award className="h-5 w-5 text-teal-600" />
                      Selected Vendor
                    </h3>
                    <div className="flex items-start gap-4">
                      {confirmedBooking.bid.business_logo && (
                        <Avatar className="h-16 w-16 border-2 border-teal-200">
                          <AvatarImage src={confirmedBooking.bid.business_logo} />
                          <AvatarFallback className="bg-teal-100 text-teal-700 font-bold">
                            {confirmedBooking.bid.business_name?.[0]}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <div className="flex-1">
                        <p className="font-bold text-lg">{confirmedBooking.bid.business_name || 'Vendor'}</p>
                        {confirmedBooking.bid.vendor_name && (
                          <p className="text-sm text-muted-foreground">by {confirmedBooking.bid.vendor_name}</p>
                        )}
                        {confirmedBooking.bid.short_note && (
                          <p className="text-sm mt-2 italic text-muted-foreground">"{confirmedBooking.bid.short_note}"</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Payment Info */}
                <div className="bg-amber-50 dark:bg-amber-900/20 p-6 rounded-xl border border-amber-200 dark:border-amber-800">
                  <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-amber-600" />
                    Payment Information
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold">Payment Status:</span>
                      <Badge className={confirmedBooking.payment_status === 'paid' ? 'bg-green-500' : 'bg-orange-500'}>
                        {confirmedBooking.payment_status === 'paid' ? 'Paid' : 'Pending'}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold">Payment Method:</span>
                      <span className="text-sm capitalize">{confirmedBooking.payment_method || 'Not specified'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    setShowBookingConfirmation(false);
                    router.push('/userBooking?tab=bookings');
                  }}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View My Bookings
                </Button>
                {confirmedBooking.bid?.vendor_id && (
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={async () => {
                      try {
                        await openChat(
                          String(confirmedBooking.bid.vendor_id),
                          null,
                          confirmedBooking.bid.vendor_name || 'Vendor',
                          confirmedBooking.bid.vendor_avatar
                        );
                        setShowBookingConfirmation(false);
                      } catch (error: any) {
                        toast.error("Failed to open chat");
                      }
                    }}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Contact Vendor
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => setShowBookingConfirmation(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
