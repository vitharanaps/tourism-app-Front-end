"use client"
import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Users,
  Building2,
  MapPin,
  DollarSign,
  TrendingUp,
  Search,
  AlertTriangle,
  CheckCircle,
  Settings,
  FileText,
  MessageSquare,
  ShieldAlert,
  Loader2,
  Calendar,
  User,
  Mail,
  Phone,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { formatPrice } from '../../lib/utils'
import { generateData } from '../../lib/mockData'
import { BarChart } from '@/components/charts/BarChart'
import { useAuth } from '../../contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { CategoryManager } from './CategoryManager'
import { UserManagement } from './UserManagement'
import { BusinessManagement } from './BusinessManagement'
import { ListingManagement } from './ListingManagement'
import { TourManagement } from './TourManagement'
import { TourRequestManagement } from './TourRequestManagement'
import { api } from '../../lib/api'
import { toast } from 'sonner'
import { format, startOfMonth, endOfMonth } from 'date-fns'

const mockData = generateData(20);

export function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview')
  const [bookings, setBookings] = useState<any[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [loadingChats, setLoadingChats] = useState(false);
  const [bookingsPage, setBookingsPage] = useState(1);
  const [chatsPage, setChatsPage] = useState(1);
  const [bookingsTotalPages, setBookingsTotalPages] = useState(1);
  const [chatsTotalPages, setChatsTotalPages] = useState(1);
  const [bookingsSearch, setBookingsSearch] = useState('');
  const [chatsSearch, setChatsSearch] = useState('');
  const [selectedChat, setSelectedChat] = useState<any | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [showBookingDetailsModal, setShowBookingDetailsModal] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [showChatDialog, setShowChatDialog] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [commissionData, setCommissionData] = useState<{ summary: { totalCommission: number; totalVendorPayout: number; totalRevenue: number }; bookings: any[] } | null>(null);
  const [adminPayouts, setAdminPayouts] = useState<any[]>([]);
  const [loadingCommission, setLoadingCommission] = useState(false);
  const [commissionFromDate, setCommissionFromDate] = useState<string>(() => format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [commissionToDate, setCommissionToDate] = useState<string>(() => format(endOfMonth(new Date()), 'yyyy-MM-dd'));
  const [weeklyVendorPayout, setWeeklyVendorPayout] = useState<{ weekStart: string; vendorId: number; vendorName: string; bookingCount: number; totalPayout: number; totalCommission: number }[]>([]);


  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      router.push('/');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (activeTab === 'bookings' || activeTab === 'overview') {
      fetchBookings();
    }
  }, [activeTab, bookingsPage, bookingsSearch]);

  useEffect(() => {
    if (activeTab === 'chats' || activeTab === 'overview') {
      fetchChats();
    }
  }, [activeTab, chatsPage, chatsSearch]);

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchDashboardStats();
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'commission') {
      fetchCommission();
    }
  }, [activeTab]);

  const fetchCommission = async () => {
    setLoadingCommission(true);
    try {
      const params: { fromDate?: string; toDate?: string } = {};
      if (commissionFromDate) params.fromDate = commissionFromDate;
      if (commissionToDate) params.toDate = commissionToDate;
      const [commRes, payRes] = await Promise.all([
        api.getCommissionAdmin(Object.keys(params).length ? params : undefined),
        api.getPayoutsAdmin(Object.keys(params).length ? params : undefined),
      ]);
      setCommissionData(commRes);
      setWeeklyVendorPayout(payRes || []);
    } catch (e) {
      console.error('Failed to fetch commission', e);
      toast.error('Failed to load commission data');
      setCommissionData(null);
      setAdminPayouts([]);
      setWeeklyVendorPayout([]);
    } finally {
      setLoadingCommission(false);
    }
  };

  const fetchDashboardStats = async () => {
    setLoadingStats(true);
    try {
      const stats = await api.getDashboardStatsAdmin();
      setDashboardStats(stats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const data = await api.getAllBookingsAdmin({
        page: bookingsPage,
        limit: 20,
        search: bookingsSearch || undefined
      });

      // Validate response structure
      if (data && typeof data === 'object') {
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
        setBookingsTotalPages(data.totalPages || 1);
      } else {
        console.warn('Unexpected response format:', data);
        setBookings([]);
        setBookingsTotalPages(1);
      }
    } catch (error: any) {
      console.error('Error fetching bookings - Full error:', error);
      console.error('Error status:', error?.status);
      console.error('Error body:', error?.body);
      console.error('Error responseText:', error?.responseText);

      let errorMessage = error?.body?.error || error?.body?.message || error?.message || `Failed to load bookings${error?.status ? ` (${error.status})` : ''}`;

      // Include error detail if available (for development)
      if (error?.body?.errorDetail && process.env.NODE_ENV === 'development') {
        errorMessage += ` - ${error.body.errorDetail}`;
      }

      toast.error(errorMessage);

      // Set empty array on error to prevent UI issues
      setBookings([]);
      setBookingsTotalPages(1);
    } finally {
      setLoadingBookings(false);
    }
  };

  const fetchChats = async () => {
    setLoadingChats(true);
    try {
      const data = await api.getAllChatsAdmin({
        page: chatsPage,
        limit: 20,
        search: chatsSearch || undefined
      });
      setChats(data.chats || []);
      setChatsTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Error fetching chats:', error);
      toast.error('Failed to load chats');
    } finally {
      setLoadingChats(false);
    }
  };

  const handleViewChat = async (chat: any) => {
    setSelectedChat(chat);
    setShowChatDialog(true);
    setLoadingMessages(true);
    try {
      const messages = await api.getChatMessages(chat.id);
      setChatMessages(messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load conversation');
      setChatMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show unauthorized message if not admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <Card className="max-w-md mx-4">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
              <ShieldAlert className="h-8 w-8 text-red-600" />
            </div>
            <CardTitle className="text-2xl">Access Denied</CardTitle>
            <CardDescription>You do not have permission to access the admin dashboard.</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => router.push('/')} className="w-full">
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const chartData = dashboardStats?.monthlyRevenue || [
    { name: 'Jan', value: 0 },
    { name: 'Feb', value: 0 },
    { name: 'Mar', value: 0 },
    { name: 'Apr', value: 0 },
    { name: 'May', value: 0 },
    { name: 'Jun', value: 0 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300">Manage users, vendors, and platform content</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Vertical sidebar - left side */}
          <aside className="w-full lg:w-56 xl:w-60 shrink-0 lg:border-r lg:border-border bg-card lg:rounded-r-xl p-2 lg:py-4">
            <TabsList className="flex flex-row lg:flex-col h-auto flex-wrap lg:flex-nowrap bg-transparent p-0 gap-1 w-full">
              <TabsTrigger value="overview" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Overview
              </TabsTrigger>
              <TabsTrigger value="categories" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Categories
              </TabsTrigger>
              <TabsTrigger value="users" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Users
              </TabsTrigger>
              <TabsTrigger value="businesses" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Businesses
              </TabsTrigger>
              <TabsTrigger value="listings" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Listings
              </TabsTrigger>
              <TabsTrigger value="tours" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Tours
              </TabsTrigger>
              <TabsTrigger value="tour-requests" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Ideas
              </TabsTrigger>
              <TabsTrigger value="bookings" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Bookings
              </TabsTrigger>
              <TabsTrigger value="commission" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Commission & Payouts
              </TabsTrigger>
              <TabsTrigger value="chats" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Chats
              </TabsTrigger>
              <TabsTrigger value="reports" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Reports
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex-1 lg:flex-none lg:w-full justify-start rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 dark:data-[state=active]:bg-blue-900/30 dark:data-[state=active]:text-blue-300 lg:px-3 lg:py-2.5">
                Settings
              </TabsTrigger>
            </TabsList>
          </aside>

          {/* Main content area */}
          <div className="flex-1 min-w-0 space-y-6">
            <TabsContent value="overview" className="space-y-6 mt-0">
              {loadingStats ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {dashboardStats?.users?.total?.toLocaleString() || '0'}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {dashboardStats?.users?.growth && parseFloat(dashboardStats.users.growth) >= 0 ? '+' : ''}
                          {dashboardStats?.users?.growth || '0'}% this month
                        </p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Vendors</CardTitle>
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {dashboardStats?.users?.activeVendors?.toLocaleString() || '0'}
                        </div>
                        <p className="text-xs text-muted-foreground">Business owners</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {dashboardStats?.listings?.total?.toLocaleString() || '0'}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {dashboardStats?.listings?.growth && parseFloat(dashboardStats.listings.growth) >= 0 ? '+' : ''}
                          {dashboardStats?.listings?.growth || '0'}% this month
                        </p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Platform Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {formatPrice(dashboardStats?.revenue?.total || 0)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {dashboardStats?.revenue?.growth && parseFloat(dashboardStats.revenue.growth) >= 0 ? '+' : ''}
                          {dashboardStats?.revenue?.growth || '0'}% this month
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader><CardTitle>Platform Revenue</CardTitle></CardHeader>
                  <CardContent>
                    <BarChart data={chartData} title="" />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Pending Actions</CardTitle>
                    <CardDescription>Items requiring admin attention</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                      <div className="flex-1">
                        <p className="font-medium">Vendor Verification</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">5 vendors pending verification</p>
                      </div>
                      <Button size="sm">Review</Button>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                      <MessageSquare className="h-5 w-5 text-red-600" />
                      <div className="flex-1">
                        <p className="font-medium">Reported Content</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">3 listings flagged for review</p>
                      </div>
                      <Button size="sm" variant="outline">Review</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Temporarily removed: Recent Seat Booking Tour Details */}
              {/* <Card>
              <CardHeader>
                <CardTitle>Recent Seat Booking Tours</CardTitle>
                <CardDescription>Latest tour bookings with seat details</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingBookings ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : bookings.filter((b: any) => b.booking_type === 'schedule_tour' || b.booking_type === 'tour').length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No tour bookings found</p>
                ) : (
                  <div className="space-y-4">
                    {bookings
                      .filter((b: any) => b.booking_type === 'schedule_tour' || b.booking_type === 'tour')
                      .slice(0, 5)
                      .map((booking: any, index: number) => (
                        <div key={`tour-booking-${booking.id}-${index}`} className="border rounded-lg p-4 space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-semibold">{booking.listing_title || 'Tour Booking'}</p>
                              <p className="text-sm text-muted-foreground">
                                {booking.user_name} ({booking.user_email})
                              </p>
                            </div>
                            <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                              {booking.status}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                            <div>
                              <p className="text-muted-foreground">Seats Booked</p>
                              <p className="font-medium">{booking.seats_booked || booking.quantity || 1}</p>
                            </div>
                            {booking.schedule_total_seats && (
                              <div>
                                <p className="text-muted-foreground">Total Seats</p>
                                <p className="font-medium">{booking.schedule_total_seats}</p>
                              </div>
                            )}
                            {booking.tour_start_date && (
                              <div>
                                <p className="text-muted-foreground">Start Date</p>
                                <p className="font-medium">{format(new Date(booking.tour_start_date), 'MMM dd, yyyy')}</p>
                              </div>
                            )}
                            <div>
                              <p className="text-muted-foreground">Total Price</p>
                              <p className="font-medium">
                                {formatPrice(booking.total_price || 0)}
                                {booking.exchange_rate_lkr && (
                                  <span className="text-[10px] text-muted-foreground block font-normal mt-0.5">
                                    Rate: 1 USD = {Number(booking.exchange_rate_lkr).toFixed(2)} LKR <br />
                                    Total: {new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(Number(booking.total_price || 0) * Number(booking.exchange_rate_lkr))}
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                          {booking.tour_from_location && booking.tour_to_location && (
                            <div className="text-sm text-muted-foreground">
                              <MapPin className="h-3 w-3 inline mr-1" />
                              {booking.tour_from_location} → {booking.tour_to_location}
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card> */}

              {/* Recent Chats */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Inquiries (Chats)</CardTitle>
                  <CardDescription>Latest customer inquiries and conversations</CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingChats ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : chats.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No chats found</p>
                  ) : (
                    <div className="space-y-3">
                      {chats.slice(0, 5).map((chat: any, index: number) => (
                        <div
                          key={`overview-chat-${chat.id}-${index}`}
                          className="border rounded-lg p-4 space-y-2 cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => handleViewChat(chat)}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-semibold">{chat.listing_title || 'General Inquiry'}</p>
                              <p className="text-sm text-muted-foreground">
                                {chat.user_name} ↔ {chat.vendor_name}
                              </p>
                            </div>
                            {chat.business_is_blocked && (
                              <Badge variant="destructive" className="text-xs">Business Blocked</Badge>
                            )}
                          </div>
                          {chat.last_message && (
                            <p className="text-sm text-muted-foreground line-clamp-2">{chat.last_message}</p>
                          )}
                          <div className="flex justify-between items-center text-xs text-muted-foreground">
                            <span>{chat.message_count || 0} messages</span>
                            {chat.last_message_time && (
                              <span>{format(new Date(chat.last_message_time), 'MMM dd, yyyy HH:mm')}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="categories">
              <CategoryManager />
            </TabsContent>

            <TabsContent value="users">
              <UserManagement />
            </TabsContent>
            <TabsContent value="businesses">
              <BusinessManagement />
            </TabsContent>
            <TabsContent value="listings">
              <ListingManagement />
            </TabsContent>

            <TabsContent value="tours">
              <TourManagement />
            </TabsContent>

            <TabsContent value="bookings" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>All Bookings</CardTitle>
                  <CardDescription>View and manage all platform bookings. (Tour seat booking is temporarily disabled.)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search bookings..."
                        value={bookingsSearch}
                        onChange={(e) => { setBookingsSearch(e.target.value); setBookingsPage(1); }}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  {loadingBookings ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : bookings.length === 0 ? (
                    <p className="text-center text-muted-foreground py-12">No bookings found</p>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Booking ID</TableHead>
                              <TableHead>Customer</TableHead>
                              <TableHead>Listing/Tour</TableHead>
                              <TableHead>Type</TableHead>
                              <TableHead>Seats/Guests</TableHead>
                              <TableHead>Dates</TableHead>
                              <TableHead>Total Price</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Cancellation</TableHead>
                              <TableHead>Refund</TableHead>
                              <TableHead>Business</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {bookings.map((booking: any, index: number) => (
                              <TableRow
                                key={`booking-${booking.id}-${index}`}
                                className="cursor-pointer hover:bg-muted/50 transition-colors"
                                onClick={() => {
                                  setSelectedBooking(booking);
                                  setShowBookingDetailsModal(true);
                                }}
                              >
                                <TableCell className="font-mono text-xs">#{booking.id}</TableCell>
                                <TableCell>
                                  <div>
                                    <p className="font-medium">{booking.user_name}</p>
                                    <p className="text-xs text-muted-foreground">{booking.user_email}</p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <p className="font-medium">{booking.listing_title || 'Tour Booking'}</p>
                                  {(booking.tour_from_location || booking.tour_to_location) && (
                                    <p className="text-xs text-muted-foreground">
                                      {booking.tour_from_location} → {booking.tour_to_location}
                                    </p>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <Badge variant="outline">
                                    {/* Temporarily removed: Tour seat booking type detection */}
                                    {'Listing'}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  {/* Temporarily removed: Tour seat booking display */}
                                  <span>{booking.quantity || 1} guests</span>
                                </TableCell>
                                <TableCell>
                                  {booking.tour_start_date ? (
                                    <div className="text-sm">
                                      <p>{format(new Date(booking.tour_start_date), 'MMM dd, yyyy')}</p>
                                      {booking.tour_end_date && (
                                        <p className="text-xs text-muted-foreground">
                                          to {format(new Date(booking.tour_end_date), 'MMM dd, yyyy')}
                                        </p>
                                      )}
                                    </div>
                                  ) : booking.start_date ? (
                                    <div className="text-sm">
                                      <p>{format(new Date(booking.start_date), 'MMM dd, yyyy')}</p>
                                      {booking.end_date && (
                                        <p className="text-xs text-muted-foreground">
                                          to {format(new Date(booking.end_date), 'MMM dd, yyyy')}
                                        </p>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </TableCell>
                                <TableCell className="font-medium">
                                  <div>
                                    {formatPrice(booking.total_price || 0)}
                                    {booking.exchange_rate_lkr && (
                                      <div className="text-[10px] text-muted-foreground mt-0.5 font-normal">
                                        Rate: 1 USD = {Number(booking.exchange_rate_lkr).toFixed(2)} LKR <br />
                                        Total: {new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(Number(booking.total_price || 0) * Number(booking.exchange_rate_lkr))}
                                      </div>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge variant={
                                    booking.status === 'confirmed' ? 'default' :
                                      booking.status === 'cancelled' ? 'destructive' :
                                        booking.status === 'appealed' ? 'outline' : 'secondary'
                                  } className={booking.status === 'appealed' ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200' : ''}>
                                    {booking.status}
                                  </Badge>
                                </TableCell>
                                <TableCell className="max-w-[200px]">
                                  {booking.status === 'cancelled' || booking.status === 'appealed' ? (
                                    <div className="text-xs space-y-1">
                                      {booking.cancelled_by && (
                                        <p className="text-muted-foreground">
                                          <span className="font-medium text-foreground">By: </span>
                                          {
                                            String(booking.cancelled_by) === String(booking.user_id) ? 'Customer' :
                                              String(booking.cancelled_by) === String(booking.vendor_id) ? 'Vendor' :
                                                'Admin'
                                          }
                                        </p>
                                      )}
                                      {booking.cancellation_reason && (
                                        <p className="text-muted-foreground" title={booking.cancellation_reason}>
                                          <span className="font-medium text-foreground">Reason: </span>
                                          {booking.cancellation_reason.length > 60 ? `${booking.cancellation_reason.slice(0, 60)}…` : booking.cancellation_reason}
                                        </p>
                                      )}
                                      {booking.cancelled_at && (
                                        <p className="text-muted-foreground">
                                          {format(new Date(booking.cancelled_at), 'MMM dd, yyyy HH:mm')}
                                        </p>
                                      )}
                                      {!booking.cancelled_by && !booking.cancellation_reason && !booking.cancelled_at && (
                                        <span className="text-muted-foreground">—</span>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-muted-foreground">—</span>
                                  )}
                                </TableCell>
                                <TableCell className="max-w-[180px]">
                                  {(booking.status === 'appealed' || booking.refund_appealed_at) ? (
                                    booking.refund_granted_at ? (
                                      <div className="text-xs space-y-1">
                                        <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">Refund granted</Badge>
                                        <p className="text-muted-foreground mt-1">
                                          {format(new Date(booking.refund_granted_at), 'MMM dd, yyyy')}
                                        </p>
                                      </div>
                                    ) : (
                                      <div className="flex flex-col gap-2">
                                        <Badge variant="outline" className="w-fit bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">Appealed</Badge>
                                        <Button
                                          size="sm"
                                          variant="default"
                                          className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700"
                                          onClick={async () => {
                                            if (!confirm('Mark this booking as refund granted? The customer will see "Refund granted".')) return;
                                            try {
                                              await api.grantRefundAdmin(booking.id);
                                              toast.success('Refund granted');
                                              fetchBookings();
                                            } catch (e: any) {
                                              toast.error(e?.message || 'Failed to grant refund');
                                            }
                                          }}
                                        >
                                          <CheckCircle className="h-3 w-3 mr-1" />
                                          Grant refund
                                        </Button>
                                      </div>
                                    )
                                  ) : (
                                    <span className="text-muted-foreground">—</span>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {booking.business_name ? (
                                    <div>
                                      <p className="font-medium">{booking.business_name}</p>
                                      {booking.business_is_blocked && (
                                        <Badge variant="destructive" className="text-xs mt-1">Blocked</Badge>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <p className="text-sm text-muted-foreground">Page {bookingsPage} of {bookingsTotalPages}</p>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => setBookingsPage(p => Math.max(1, p - 1))} disabled={bookingsPage === 1}>
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setBookingsPage(p => Math.min(bookingsTotalPages, p + 1))} disabled={bookingsPage === bookingsTotalPages}>
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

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
                            <Badge variant="outline" className={`mt-1 ${selectedBooking.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                              {selectedBooking.payment_status?.toUpperCase() || 'UNPAID'}
                            </Badge>
                          </div>
                        </DialogHeader>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Left Column: Product & Schedule */}
                          <div className="space-y-6">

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
                                            String(selectedBooking.cancelled_by) === String(selectedBooking.vendor_id) ? 'Vendor' :
                                              'Admin (You)'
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
                                  <span className="text-xs text-muted-foreground uppercase font-bold block mb-1">Check-in / Start</span>
                                  <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-gray-500" />
                                    <span className="font-semibold text-sm">
                                      {selectedBooking.tour_start_date ? format(new Date(selectedBooking.tour_start_date), "MMM dd, yyyy") :
                                        selectedBooking.start_date ? format(new Date(selectedBooking.start_date), "MMM dd, yyyy") : "N/A"}
                                    </span>
                                  </div>
                                </div>
                                <div>
                                  <span className="text-xs text-muted-foreground uppercase font-bold block mb-1">Check-out / End</span>
                                  <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-gray-500" />
                                    <span className="font-semibold text-sm">
                                      {selectedBooking.tour_end_date ? format(new Date(selectedBooking.tour_end_date), "MMM dd, yyyy") :
                                        selectedBooking.end_date ? format(new Date(selectedBooking.end_date), "MMM dd, yyyy") : "N/A"}
                                    </span>
                                  </div>
                                </div>
                                <div>
                                  <span className="text-xs text-muted-foreground uppercase font-bold block mb-1">Guests / Seats</span>
                                  <div className="flex items-center gap-2">
                                    <Users className="h-4 w-4 text-gray-500" />
                                    <span className="font-semibold text-sm">
                                      {selectedBooking.seats_booked || selectedBooking.quantity || 1} People
                                    </span>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>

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

                          {/* Right Column: Customer, Vendor & Payment */}
                          <div className="space-y-6">

                            {/* Vendor Information - Admin Only */}
                            <Card className="border-l-4 border-l-purple-500">
                              <CardHeader className="pb-3 bg-purple-50/50">
                                <CardTitle className="text-base flex items-center gap-2 text-purple-900">
                                  <Building2 className="h-4 w-4" /> Vendor Information
                                </CardTitle>
                              </CardHeader>
                              <CardContent className="pt-4 space-y-3">
                                <div className="flex justify-between">
                                  <span className="text-sm text-muted-foreground">Business Name</span>
                                  <span className="font-medium">{selectedBooking.business_name || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-muted-foreground">Vendor Name</span>
                                  <span className="font-medium">{selectedBooking.vendor_name || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-muted-foreground">Contact Email</span>
                                  <span className="font-medium text-sm">{selectedBooking.vendor_email || 'N/A'}</span>
                                </div>
                                {selectedBooking.business_is_blocked && (
                                  <div className="bg-red-50 text-red-700 p-2 text-xs font-bold rounded text-center uppercase tracking-wide border border-red-200">
                                    Business Blocked
                                  </div>
                                )}
                              </CardContent>
                            </Card>

                            <Card>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <User className="h-4 w-4" /> Guest Information
                                </CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-4">
                                <div className="flex items-center gap-4">
                                  <Avatar className="h-12 w-12 border-2 border-gray-100">
                                    <AvatarImage src={selectedBooking.user_image} />
                                    <AvatarFallback className="text-lg bg-gray-100">{selectedBooking.user_name?.[0]}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <p className="font-bold">{selectedBooking.user_name || "Guest Customer"}</p>
                                    <p className="text-sm text-muted-foreground">ID: #{selectedBooking.user_id}</p>
                                  </div>
                                </div>
                                <div className="grid grid-cols-1 gap-2 pt-2">
                                  <div className="flex items-center gap-3 text-sm">
                                    <Mail className="h-3 w-3 text-gray-400" />
                                    <a href={`mailto:${selectedBooking.user_email}`} className="text-blue-600 hover:underline">
                                      {selectedBooking.user_email || "No email"}
                                    </a>
                                  </div>
                                  <div className="flex items-center gap-3 text-sm">
                                    <Phone className="h-3 w-3 text-gray-400" />
                                    <a href={`tel:${selectedBooking.user_phone}`} className="text-blue-600 hover:underline">
                                      {selectedBooking.user_phone || "No phone"}
                                    </a>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>

                            <Card>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <DollarSign className="h-4 w-4" /> Payment Details
                                </CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-3">
                                <div className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">Method</span>
                                  <span className="font-medium capitalize">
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
            </TabsContent>

            <TabsContent value="commission" className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Payment & Commission</h2>
                  <p className="text-sm text-muted-foreground">Billing by date range: payable to vendor (90%) and pay to system (10% commission)</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-muted-foreground whitespace-nowrap">From</span>
                  <Input
                    type="date"
                    value={commissionFromDate}
                    onChange={(e) => setCommissionFromDate(e.target.value)}
                    className="w-[140px]"
                  />
                  <span className="text-sm text-muted-foreground whitespace-nowrap">To</span>
                  <Input
                    type="date"
                    value={commissionToDate}
                    onChange={(e) => setCommissionToDate(e.target.value)}
                    className="w-[140px]"
                  />
                  <Button size="sm" variant="secondary" onClick={fetchCommission} disabled={loadingCommission}>
                    {loadingCommission ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                  </Button>
                </div>
              </div>
              {loadingCommission ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : !commissionData ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <DollarSign className="h-10 w-10 mx-auto mb-4 opacity-20" />
                    <p>Unable to load commission data.</p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardContent className="pt-6">
                        <p className="text-sm font-medium text-muted-foreground">Pay to system (system charge, 10%)</p>
                        <p className="text-2xl font-bold text-emerald-600">{formatPrice(commissionData.summary?.totalCommission ?? 0)}</p>
                        <p className="text-xs text-muted-foreground mt-1">{commissionFromDate} – {commissionToDate}</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <p className="text-sm font-medium text-muted-foreground">Payable to vendor (90%)</p>
                        <p className="text-2xl font-bold text-blue-600">{formatPrice(commissionData.summary?.totalVendorPayout ?? 0)}</p>
                        <p className="text-xs text-muted-foreground mt-1">{commissionFromDate} – {commissionToDate}</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <p className="text-sm font-medium text-muted-foreground">Total paid revenue</p>
                        <p className="text-2xl font-bold">{formatPrice(commissionData.summary?.totalRevenue ?? 0)}</p>
                        <p className="text-xs text-muted-foreground mt-1">{commissionFromDate} – {commissionToDate}</p>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle>Paid bookings (commission breakdown)</CardTitle>
                      <CardDescription>Each paid booking: 10% to platform, 90% to vendor. For card payments pay 90% to vendor.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {(!commissionData.bookings || commissionData.bookings.length === 0) ? (
                        <p className="text-center py-8 text-muted-foreground">No paid bookings yet.</p>
                      ) : (
                        <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Vendor</TableHead>
                                <TableHead>Listing / Tour</TableHead>
                                <TableHead>Paid at</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                                <TableHead className="text-right">Pay to system</TableHead>
                                <TableHead className="text-right">Payable to vendor</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {commissionData.bookings.map((b: any) => (
                                <TableRow key={b.id}>
                                  <TableCell className="font-mono text-xs">#{b.id}</TableCell>
                                  <TableCell>{b.vendor_name || '—'}</TableCell>
                                  <TableCell>{b.listing_title || '—'}</TableCell>
                                  <TableCell>{b.paid_at ? format(new Date(b.paid_at), 'MMM dd, yyyy') : '—'}</TableCell>
                                  <TableCell className="text-right">{formatPrice(Number(b.total_price) || 0)}</TableCell>
                                  <TableCell className="text-right text-amber-600">{formatPrice(Number(b.commission_amount) || 0)}</TableCell>
                                  <TableCell className="text-right">{formatPrice(Number(b.vendor_payout_amount) || 0)}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Weekly Payouts & Settlement</CardTitle>
                      <CardDescription>
                        Breakdown of Online (Card) vs Cash sales.
                        <br />
                        <strong>Net Payout = (Online Sales - Commission) - (Cash Sales Commission)</strong>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {weeklyVendorPayout.length === 0 ? (
                        <p className="text-center py-8 text-muted-foreground">No weekly data for the selected range.</p>
                      ) : (
                        <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Week</TableHead>
                                <TableHead>Vendor</TableHead>
                                <TableHead className="text-right">Online Sales</TableHead>
                                <TableHead className="text-right">Cash Sales</TableHead>
                                <TableHead className="text-right">Total Comm.</TableHead>
                                <TableHead className="text-right">Net Payout</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead></TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {weeklyVendorPayout.map((row: any, idx: number) => (
                                <TableRow key={`${row.weekStart}-${row.vendorId ?? idx}`}>
                                  <TableCell className="whitespace-nowrap">{row.weekStart ? format(new Date(row.weekStart), 'MMM dd') : '—'}</TableCell>
                                  <TableCell>
                                    <div className="flex flex-col">
                                      <span className="font-medium">{row.vendorName || '—'}</span>
                                      <span className="text-xs text-muted-foreground">{row.businessName}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-right">{formatPrice(Number(row.onlineSales) || 0)}</TableCell>
                                  <TableCell className="text-right">{formatPrice(Number(row.cashSales) || 0)}</TableCell>
                                  <TableCell className="text-right text-red-500">-{formatPrice(Number(row.commissionTotal) || 0)}</TableCell>
                                  <TableCell className="text-right font-bold">
                                    <span className={row.netPayout >= 0 ? 'text-green-600' : 'text-red-600'}>
                                      {formatPrice(Math.abs(Number(row.netPayout) || 0))}
                                    </span>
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
                                          await api.downloadPayoutPDF(row.vendorId, row.weekStart);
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
                  <Card>
                    <CardHeader>
                      <CardTitle>Payout records (to vendors)</CardTitle>
                      <CardDescription>Mark as paid when you have sent 90% to the vendor.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {adminPayouts.length === 0 ? (
                        <p className="text-center py-8 text-muted-foreground">No payout records yet.</p>
                      ) : (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Vendor</TableHead>
                              <TableHead>Period</TableHead>
                              <TableHead className="text-right">Payout</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead></TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {adminPayouts.map((p: any) => (
                              <TableRow key={p.id}>
                                <TableCell>{p.vendor_name}</TableCell>
                                <TableCell>{format(new Date(p.period_start), 'MMM dd')} – {format(new Date(p.period_end), 'MMM dd, yyyy')}</TableCell>
                                <TableCell className="text-right">{formatPrice(p.payout_amount)}</TableCell>
                                <TableCell><Badge variant={p.status === 'paid' ? 'default' : 'secondary'}>{p.status}</Badge></TableCell>
                                <TableCell>
                                  {p.status !== 'paid' && (
                                    <Button size="sm" variant="outline" onClick={async () => {
                                      try {
                                        await api.markPayoutPaidAdmin(p.id);
                                        toast.success('Marked as paid');
                                        fetchCommission();
                                      } catch (e: any) {
                                        toast.error(e?.message || 'Failed');
                                      }
                                    }}>Mark as paid</Button>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>

            <TabsContent value="chats" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>All Chats & Inquiries</CardTitle>
                  <CardDescription>View all customer inquiries and conversations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search chats..."
                        value={chatsSearch}
                        onChange={(e) => { setChatsSearch(e.target.value); setChatsPage(1); }}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  {loadingChats ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : chats.length === 0 ? (
                    <p className="text-center text-muted-foreground py-12">No chats found</p>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Chat ID</TableHead>
                              <TableHead>Customer</TableHead>
                              <TableHead>Vendor</TableHead>
                              <TableHead>Listing/Tour</TableHead>
                              <TableHead>Last Message</TableHead>
                              <TableHead>Messages</TableHead>
                              <TableHead>Business</TableHead>
                              <TableHead>Created</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {chats.map((chat: any, index: number) => (
                              <TableRow
                                key={`chat-${chat.id}-${index}`}
                                className="cursor-pointer hover:bg-muted/50"
                                onClick={() => handleViewChat(chat)}
                              >
                                <TableCell className="font-mono text-xs">#{chat.id}</TableCell>
                                <TableCell>
                                  <div>
                                    <p className="font-medium">{chat.user_name}</p>
                                    <p className="text-xs text-muted-foreground">{chat.user_email}</p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <p className="font-medium">{chat.vendor_name}</p>
                                    <p className="text-xs text-muted-foreground">{chat.vendor_email}</p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <p className="font-medium">{chat.listing_title || 'General Inquiry'}</p>
                                </TableCell>
                                <TableCell>
                                  {chat.last_message ? (
                                    <p className="text-sm line-clamp-2">{chat.last_message}</p>
                                  ) : (
                                    <span className="text-muted-foreground">No messages</span>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <Badge variant="secondary">{chat.message_count || 0}</Badge>
                                </TableCell>
                                <TableCell>
                                  {chat.business_name ? (
                                    <div>
                                      <p className="font-medium">{chat.business_name}</p>
                                      {chat.business_is_blocked && (
                                        <Badge variant="destructive" className="text-xs mt-1">Blocked</Badge>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                  {chat.last_message_time ? (
                                    format(new Date(chat.last_message_time), 'MMM dd, yyyy HH:mm')
                                  ) : (
                                    format(new Date(chat.created_at), 'MMM dd, yyyy')
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <p className="text-sm text-muted-foreground">Page {chatsPage} of {chatsTotalPages}</p>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => setChatsPage(p => Math.max(1, p - 1))} disabled={chatsPage === 1}>
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setChatsPage(p => Math.min(chatsTotalPages, p + 1))} disabled={chatsPage === chatsTotalPages}>
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Chat Conversation Dialog */}
            <Dialog open={showChatDialog} onOpenChange={setShowChatDialog}>
              <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-4 border-b bg-muted/5">
                  <DialogTitle className="flex items-center justify-between">
                    <span>Conversation Review</span>
                    {selectedChat && (
                      <Badge variant={selectedChat.listing_title ? "outline" : "secondary"}>
                        {selectedChat.listing_title || "General Inquiry"}
                      </Badge>
                    )}
                  </DialogTitle>
                  {selectedChat && (
                    <div className="flex items-center justify-between mt-4 bg-background p-3 rounded-lg border">
                      {/* Customer Side */}
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-background shadow-sm">
                          <AvatarImage src={selectedChat.user_image} />
                          <AvatarFallback className="bg-blue-100 text-blue-700">
                            {selectedChat.user_name?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-bold leading-none mb-1">{selectedChat.user_name}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span>
                            Customer
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-center px-4">
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">vs</span>
                        <div className="w-px h-8 bg-border my-1"></div>
                      </div>

                      {/* Vendor Side */}
                      <div className="flex items-center gap-3 text-right flex-row-reverse">
                        <Avatar className="h-10 w-10 border-2 border-background shadow-sm">
                          <AvatarImage src={selectedChat.vendor_image} />
                          <AvatarFallback className="bg-orange-100 text-orange-700">
                            {selectedChat.vendor_name?.charAt(0) || 'V'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-bold leading-none mb-1">{selectedChat.vendor_name}</p>
                          <p className="text-xs text-muted-foreground flex items-center justify-end gap-1">
                            Vendor
                            <span className="w-2 h-2 rounded-full bg-orange-500 inline-block"></span>
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-4 bg-muted/10 space-y-6 min-h-[400px]">
                  {loadingMessages ? (
                    <div className="flex items-center justify-center h-full">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : chatMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center opacity-50">
                      <MessageSquare className="h-12 w-12 mb-3" />
                      <p>No messages in this conversation</p>
                    </div>
                  ) : (
                    chatMessages.map((msg: any, index: number) => {
                      const isCustomer = String(msg.sender_id) === String(selectedChat?.user_id);
                      const senderName = isCustomer ? selectedChat?.user_name : selectedChat?.vendor_name;
                      const senderImage = isCustomer ? selectedChat?.user_image : selectedChat?.vendor_image;

                      return (
                        <div key={`message-${msg.id}-${index}`} className={`flex w-full ${isCustomer ? 'justify-start' : 'justify-end'}`}>
                          <div className={`flex gap-3 max-w-[80%] ${isCustomer ? 'flex-row' : 'flex-row-reverse'}`}>
                            <Avatar className="h-8 w-8 mt-1 border shadow-sm shrink-0">
                              <AvatarImage src={senderImage} />
                              <AvatarFallback>{senderName?.charAt(0) || '?'}</AvatarFallback>
                            </Avatar>

                            <div className={`flex flex-col ${isCustomer ? 'items-start' : 'items-end'}`}>
                              <div className={`px-4 py-3 text-sm shadow-sm ${isCustomer
                                ? 'bg-white dark:bg-gray-800 rounded-2xl rounded-tl-none border'
                                : 'bg-primary text-primary-foreground rounded-2xl rounded-tr-none'
                                }`}>
                                <p className="leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                              </div>
                              <span className="text-[10px] text-muted-foreground mt-1 px-1">
                                {format(new Date(msg.created_at), 'MMM dd, HH:mm')}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="p-4 border-t bg-background flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{chatMessages.length}</span> messages recorded
                  </div>
                  <Button variant="outline" onClick={() => setShowChatDialog(false)}>
                    Close Review
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <TabsContent value="tour-requests" className="space-y-6">
              <TourRequestManagement />
            </TabsContent>

            <TabsContent value="reports">
              <Card>
                <CardHeader><CardTitle>Reports & Exports</CardTitle></CardHeader>
                <CardContent className="text-center py-12">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Reporting UI coming soon.</p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="settings">
              <Card>
                <CardHeader><CardTitle>System Settings</CardTitle></CardHeader>
                <CardContent className="text-center py-12">
                  <Settings className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">System settings UI coming soon.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}
