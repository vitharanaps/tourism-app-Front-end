"use client"
import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Users,
  Building2,
  MapPin,
  DollarSign,
  Search,
  Loader2,
  Calendar,
  User,
  Mail,
  Phone,
  Navigation,
  Lightbulb,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  MessageSquare,
  TrendingUp,
  FileText,
  Sparkles,
  AlertTriangle
} from 'lucide-react'
import { formatPrice } from '../../lib/utils'
import { api } from '../../lib/api'
import { toast } from 'sonner'
import { format } from 'date-fns'

export function TourRequestManagement() {
  const [tourRequests, setTourRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [showRequestDetails, setShowRequestDetails] = useState(false);
  const [requestBids, setRequestBids] = useState<any[]>([]);
  const [loadingBids, setLoadingBids] = useState(false);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetchTourRequests();
    fetchStats();
  }, [statusFilter, searchTerm]);

  const fetchStats = async () => {
    try {
      const data = await api.getTourRequests({ status: 'all', limit: 1000 });
      const allRequests = data.requests || data || [];
      
      const statsData = {
        total: allRequests.length,
        open: allRequests.filter((r: any) => r.status === 'open').length,
        in_progress: allRequests.filter((r: any) => r.status === 'in_progress').length,
        completed: allRequests.filter((r: any) => r.status === 'completed').length,
        cancelled: allRequests.filter((r: any) => r.status === 'cancelled').length,
        totalBids: 0,
        totalValue: allRequests.reduce((sum: number, r: any) => sum + (r.budget_max || r.budget_min || 0), 0)
      };
      
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchTourRequests = async () => {
    setLoading(true);
    try {
      const params: any = {
        limit: 100,
        page: 1
      };
      
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      if (searchTerm) {
        params.search = searchTerm;
      }
      
      const data = await api.getTourRequests(params);
      setTourRequests(data.requests || data || []);
    } catch (error: any) {
      console.error('Error fetching tour requests:', error);
      toast.error('Failed to load tour requests');
    } finally {
      setLoading(false);
    }
  };

  const fetchBidsForRequest = async (requestId: number) => {
    setLoadingBids(true);
    try {
      const data = await api.getTourRequestById(requestId);
      setRequestBids(data.bids || []);
    } catch (error: any) {
      console.error('Error fetching bids:', error);
      toast.error('Failed to load bids');
    } finally {
      setLoadingBids(false);
    }
  };

  const handleViewRequest = async (request: any) => {
    setSelectedRequest(request);
    setShowRequestDetails(true);
    await fetchBidsForRequest(request.id);
  };

  const filteredRequests = tourRequests.filter((request: any) => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        request.title?.toLowerCase().includes(searchLower) ||
        request.user_name?.toLowerCase().includes(searchLower) ||
        request.start_location?.toLowerCase().includes(searchLower) ||
        request.end_location?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      open: { className: 'bg-blue-500', label: 'Open' },
      in_progress: { className: 'bg-yellow-500', label: 'In Progress' },
      completed: { className: 'bg-green-500', label: 'Completed' },
      cancelled: { className: 'bg-red-500', label: 'Cancelled' },
    };
    const variant = variants[status] || { className: 'bg-gray-500', label: status };
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">All tour requests</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Open Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.open}</div>
              <p className="text-xs text-muted-foreground mt-1">Accepting bids</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-yellow-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">{stats.in_progress}</div>
              <p className="text-xs text-muted-foreground mt-1">Bookings confirmed</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">{formatPrice(stats.totalValue)}</div>
              <p className="text-xs text-muted-foreground mt-1">Estimated budget</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Tour Requests & Bids Management</CardTitle>
          <CardDescription>Manage all custom tour requests and vendor bids</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, user, location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full md:w-auto">
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="open">Open</TabsTrigger>
                <TabsTrigger value="in_progress">In Progress</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
                <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-12">
              <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <p className="text-muted-foreground">No tour requests found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((request: any) => (
                <Card key={request.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                      {/* Left Section - Request Info */}
                      <div className="flex-1 space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-xl font-bold">{request.title}</h3>
                              {getStatusBadge(request.status)}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                              <User className="h-4 w-4" />
                              <span>{request.user_name || 'Unknown User'}</span>
                              <span>•</span>
                              <Calendar className="h-4 w-4" />
                              <span>{format(new Date(request.start_date), 'MMM dd, yyyy')}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-green-600">
                              {request.budget_max ? (
                                <>
                                  {formatPrice(request.budget_min || 0)} - {formatPrice(request.budget_max)}
                                </>
                              ) : request.budget_min ? (
                                formatPrice(request.budget_min)
                              ) : (
                                'Not specified'
                              )}
                            </p>
                            <p className="text-xs text-muted-foreground">{request.currency || 'USD'}</p>
                          </div>
                        </div>

                        {/* Location Info */}
                        <div className="flex items-center gap-4 text-sm">
                          {request.start_location && (
                            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-lg">
                              <Navigation className="h-4 w-4 text-blue-600" />
                              <span className="font-semibold">{request.start_location}</span>
                            </div>
                          )}
                          {request.end_location && (
                            <>
                              <span className="text-muted-foreground">→</span>
                              <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-lg">
                                <MapPin className="h-4 w-4 text-green-600" />
                                <span className="font-semibold">{request.end_location}</span>
                              </div>
                            </>
                          )}
                        </div>

                        {/* Request Details */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground mb-1">People</p>
                            <p className="font-bold flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              {request.number_of_people || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground mb-1">Duration</p>
                            <p className="font-bold">
                              {request.travel_duration_days || 'N/A'} {request.travel_duration_days === 1 ? 'Day' : 'Days'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground mb-1">Bids</p>
                            <p className="font-bold flex items-center gap-1">
                              <Award className="h-4 w-4" />
                              {request.bid_count || 0}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground mb-1">Views</p>
                            <p className="font-bold flex items-center gap-1">
                              <Eye className="h-4 w-4" />
                              {request.views_count || 0}
                            </p>
                          </div>
                        </div>

                        {request.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">{request.description}</p>
                        )}
                      </div>

                      {/* Right Section - Actions */}
                      <div className="lg:w-48 flex flex-col gap-2">
                        <Button
                          onClick={() => handleViewRequest(request)}
                          className="w-full"
                          variant="outline"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                        <Button
                          onClick={() => window.open(`/tour-request/${request.id}`, '_blank')}
                          className="w-full"
                          variant="outline"
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          View Public Page
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Request Details Dialog */}
      <Dialog open={showRequestDetails} onOpenChange={setShowRequestDetails}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedRequest && (
            <div className="space-y-6">
              <DialogHeader>
                <DialogTitle className="text-2xl flex items-center gap-2">
                  <Lightbulb className="h-6 w-6 text-yellow-500" />
                  {selectedRequest.title}
                </DialogTitle>
                <DialogDescription>
                  Tour request details and all submitted bids
                </DialogDescription>
              </DialogHeader>

              {/* Request Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Request Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">User</p>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>{selectedRequest.user_name?.[0]}</AvatarFallback>
                        </Avatar>
                        <p className="font-semibold">{selectedRequest.user_name || 'Unknown'}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">Status</p>
                      {getStatusBadge(selectedRequest.status)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">Start Date</p>
                      <p className="font-semibold">{format(new Date(selectedRequest.start_date), 'MMM dd, yyyy')}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">People</p>
                      <p className="font-semibold">{selectedRequest.number_of_people || 'N/A'} People</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">Budget</p>
                      <p className="font-semibold text-green-600">
                        {selectedRequest.budget_max ? (
                          <>
                            {formatPrice(selectedRequest.budget_min || 0)} - {formatPrice(selectedRequest.budget_max)}
                          </>
                        ) : selectedRequest.budget_min ? (
                          formatPrice(selectedRequest.budget_min)
                        ) : (
                          'Not specified'
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">Views</p>
                      <p className="font-semibold">{selectedRequest.views_count || 0}</p>
                    </div>
                  </div>

                  {selectedRequest.description && (
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-1">Description</p>
                      <p className="text-sm">{selectedRequest.description}</p>
                    </div>
                  )}

                  {selectedRequest.itinerary && Array.isArray(selectedRequest.itinerary) && selectedRequest.itinerary.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-2">Itinerary</p>
                      <div className="space-y-2">
                        {selectedRequest.itinerary.map((item: any, index: number) => (
                          <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-900 rounded">
                            <MapPin className="h-4 w-4 text-blue-500" />
                            <span className="font-semibold">{item.location}</span>
                            <span className="text-sm text-muted-foreground">({item.days} {item.days === 1 ? 'day' : 'days'})</span>
                            {item.notes && <span className="text-sm text-muted-foreground">- {item.notes}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Bids Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5" />
                    Submitted Bids ({requestBids.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingBids ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : requestBids.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Award className="h-12 w-12 mx-auto mb-4 opacity-20" />
                      <p>No bids submitted yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {requestBids
                        .sort((a: any, b: any) => {
                          if (a.is_selected) return -1;
                          if (b.is_selected) return 1;
                          return a.bid_amount - b.bid_amount;
                        })
                        .map((bid: any) => (
                          <Card
                            key={bid.id}
                            className={`border-2 ${
                              bid.is_selected && bid.status !== 'cancelled'
                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                : bid.status === 'cancelled'
                                ? 'border-orange-200 bg-orange-50 dark:bg-orange-900/20'
                                : bid.status === 'rejected'
                                ? 'border-red-200 bg-red-50 dark:bg-red-900/20'
                                : 'border-gray-200'
                            }`}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  {bid.business_logo && (
                                    <Avatar className="h-12 w-12 border-2">
                                      <AvatarImage src={bid.business_logo} />
                                      <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">
                                        {bid.business_name?.[0]}
                                      </AvatarFallback>
                                    </Avatar>
                                  )}
                                  <div>
                                    <p className="font-bold text-lg">{bid.business_name || 'Vendor'}</p>
                                    <p className="text-sm text-muted-foreground">by {bid.vendor_name || 'Unknown'}</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-2xl font-bold text-green-600">
                                    {formatPrice(bid.bid_amount)} {bid.currency || 'USD'}
                                  </p>
                                  <div className="flex items-center justify-end gap-2 mt-1">
                                    {bid.is_selected && bid.status !== 'cancelled' && (
                                      <Badge className="bg-green-500 flex items-center gap-1">
                                        <CheckCircle2 className="h-3 w-3" />
                                        Selected
                                      </Badge>
                                    )}
                                            {bid.status === 'rejected' && (
                                              <Badge className="bg-red-500 flex items-center gap-1">
                                                <XCircle className="h-3 w-3" />
                                                Rejected
                                              </Badge>
                                            )}
                                            {bid.status === 'cancelled' && (
                                              <Badge className="bg-orange-500 flex items-center gap-1">
                                                <XCircle className="h-3 w-3" />
                                                Cancelled
                                              </Badge>
                                            )}
                                            {bid.status === 'withdrawn' && (
                                              <Badge className="bg-gray-500">Withdrawn</Badge>
                                            )}
                                  </div>
                                </div>
                              </div>

                              {bid.short_note && (
                                <p className="text-sm mb-2 italic text-muted-foreground">"{bid.short_note}"</p>
                              )}

                                      {bid.detailed_proposal && (
                                        <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded border">
                                          <p className="text-xs font-semibold text-muted-foreground mb-1">Detailed Proposal:</p>
                                          <p className="text-sm whitespace-pre-wrap">{bid.detailed_proposal}</p>
                                        </div>
                                      )}

                                      {bid.cancel_reason && (
                                        <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                          <p className="text-xs font-semibold text-red-700 dark:text-red-300 mb-1 flex items-center gap-1">
                                            <AlertTriangle className="h-3 w-3" />
                                            Cancellation Reason:
                                          </p>
                                          <p className="text-sm text-red-600 dark:text-red-400 whitespace-pre-wrap">{bid.cancel_reason}</p>
                                          {bid.cancelled_at && (
                                            <p className="text-xs text-red-500 dark:text-red-500 mt-1">
                                              Cancelled on {format(new Date(bid.cancelled_at), 'MMM dd, yyyy HH:mm')}
                                            </p>
                                          )}
                                        </div>
                                      )}

                                      <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                                        <Clock className="h-3 w-3" />
                                        <span>Submitted {format(new Date(bid.created_at), 'MMM dd, yyyy HH:mm')}</span>
                                      </div>
                            </CardContent>
                          </Card>
                        ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
