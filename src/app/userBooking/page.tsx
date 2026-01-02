"use client"
import React from 'react';
import PageHeader from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import Link from 'next/link';
import { Loader2, Calendar, Users, MessageSquare, CheckCircle2, Clock, DollarSign, CreditCard, Trash2, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useSocket } from '@/contexts/SocketContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ChatView } from '@/components/chat/ChatView';


export default function UserBookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const { openChat } = useSocket();
  const [bookings, setBookings] = React.useState<any[]>([]);
  const [requests, setRequests] = React.useState<any[]>([]);
  const [chats, setChats] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [actionLoading, setActionLoading] = React.useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = React.useState(false);
  const [selectedOffer, setSelectedOffer] = React.useState<string | null>(null);
  const [selectedChat, setSelectedChat] = React.useState<any | null>(null);
  const [deletingChat, setDeletingChat] = React.useState<string | number | null>(null);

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

  React.useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  async function fetchData() {
    setLoading(true);
    try {
      const [bookingsData, requestsData, chatsData] = await Promise.all([
        api.getUserBookings(),
        api.getUserRequests(),
        api.getMyChats()
      ]);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);
      const chatList = Array.isArray(chatsData) ? chatsData : [];
      setChats(chatList);

      // Keep selected chat updated if it exists
      if (selectedChat) {
        const updated = chatList.find((c: any) => c.id === selectedChat.id);
        if (updated) setSelectedChat(updated);
      }

      // Robust extraction for requestsData which might be { success: true, data: [] }
      const actualRequests = requestsData?.data && Array.isArray(requestsData.data)
        ? requestsData.data
        : (Array.isArray(requestsData) ? requestsData : []);

      setRequests(actualRequests);
    } catch (error) {
      console.error("Failed to fetch data", error);
      toast.error("Failed to load your bookings and requests");
    } finally {
      setLoading(false);
    }
  }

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
        <Tabs defaultValue="bookings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[600px]">
            <TabsTrigger value="bookings" className="relative flex items-center justify-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Bookings</span>
              <Badge variant="secondary" className="ml-1 bg-gray-100 text-gray-700">
                {bookings.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="requests" className="relative flex items-center justify-center gap-2">
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Offer Requests</span>
              <Badge
                variant="secondary"
                className={`ml-1 ${requests.some(r => r.offer_status === 'pending') ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                {requests.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="messages" className="relative flex items-center justify-center gap-2">
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Messages</span>
              <Badge variant="secondary" className="ml-1 bg-gray-100 text-gray-700">
                {chats.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="bookings" className="space-y-6">
            {bookings.length > 0 ? (
              <div className="grid gap-6">
                {bookings.map(booking => (
                  <Card key={booking.id} className="flex flex-col md:flex-row overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative w-full md:w-1/3 h-48 md:h-auto overflow-hidden">
                      <img
                        src={booking.listing_images?.[0] || '/placeholder-listing.jpg'}
                        alt={booking.listing_title}
                        className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                      />
                      {booking.status === 'confirmed' && (
                        <Badge className="absolute top-2 left-2 bg-emerald-500">Confirmed</Badge>
                      )}
                    </div>
                    <div className="flex-grow p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-1">
                            <Link href={`/singleProduct/${booking.listing_id}`} className="hover:text-blue-600">
                              {booking.listing_title}
                            </Link>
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
                          <p className="text-sm font-semibold">{formatDate(booking.start_date)} - {formatDate(booking.end_date)}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-muted-foreground uppercase">Vendor</p>
                          <p className="text-sm font-semibold">{booking.vendor_name || 'Owner'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-muted-foreground uppercase">Payment</p>
                          <div className="flex items-center gap-1">
                            <Badge variant="outline" className="text-[10px] capitalize px-1">{booking.payment_method}</Badge>
                            <Badge className={`text-[10px] px-1 ${booking.payment_status === 'paid' ? 'bg-emerald-500' : 'bg-orange-500'}`}>
                              {booking.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                            </Badge>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-muted-foreground uppercase">Guests</p>
                          <p className="text-sm font-semibold">{booking.guests || booking.quantity} Persons</p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Button variant="outline" asChild>
                          <Link href={`/singleProduct/${booking.listing_id}`}>View Listing</Link>
                        </Button>
                        <Button
                          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                          onClick={() => {
                            openChat(booking.vendor_id, booking.listing_id, booking.vendor_name || 'Vendor');
                          }}
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span className="hidden sm:inline">Contact Vendor</span>
                        </Button>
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
                          <Button variant="outline" className="text-yellow-600 border-yellow-200 hover:bg-yellow-50" onClick={async () => {
                            if (confirm("Appeal this cancellation?")) {
                              try {
                                await api.appealBooking(booking.id);
                                toast.success("Appeal sent");
                                fetchData();
                              } catch (e) { toast.error("Failed to appeal"); }
                            }
                          }}>
                            Appeal
                          </Button>
                        ) : booking.status === 'appealed' ? (
                          <Badge className="bg-yellow-500">Appeal Pending</Badge>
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
                            {request.offer_status === 'pending' ? (
                              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 text-blue-700">
                                    <CheckCircle2 className="h-5 w-5" />
                                    <span className="font-bold">Special Offer Received!</span>
                                  </div>
                                  <p className="text-sm text-blue-600">{request.offer_message}</p>
                                </div>
                                <div className="flex items-center gap-6">
                                  <div className="text-right">
                                    <p className="text-xs text-blue-600 uppercase font-bold">New Price</p>
                                    <p className="text-3xl font-black text-blue-700">{formatPrice(request.offered_price)}</p>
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
                    {chats.some(c => c.unread_count > 0) && (
                      <Badge className="bg-blue-600">
                        {chats.reduce((sum, c) => sum + (c.unread_count || 0), 0)} new
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {chats.length > 0 ? (
                    <div className="divide-y divide-muted/50">
                      {chats.map(chat => (
                        <div
                          key={chat.id}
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
                <p className="font-bold">Pay by Cash</p>
                <p className="text-xs text-muted-foreground">Pay on arrival/delivery</p>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center gap-2 hover:border-blue-500 hover:bg-blue-50"
              onClick={() => selectedOffer && handleAcceptOffer(selectedOffer, 'card')}
              disabled={!!actionLoading}
            >
              <div className="bg-blue-100 p-2 rounded-full">
                <CreditCard className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-center">
                <p className="font-bold">Pay by Card</p>
                <p className="text-xs text-muted-foreground">Secure online payment</p>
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
    </div>
  );
}
