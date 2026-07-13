"use client";
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  MapPin,
  Navigation,
  Star,
  AlertTriangle,
  Calendar,
  Users,
  Loader2,
  Eye,
  ChevronLeft,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { formatPrice } from '../../lib/utils';
import { api } from '../../lib/api';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface Tour {
  id: number;
  title: string;
  from_location: string;
  to_location: string;
  price_per_seat: number;
  currency: string;
  number_of_days: number;
  vendor_name: string;
  business_name: string;
  business_is_blocked: boolean;
  total_schedules: number;
  active_schedules: number;
  review_count: number;
  avg_rating: number;
  complaint_count: number;
  created_at: string;
}

export function TourManagement() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, last_30_days: 0, total_vendors: 0, total_businesses: 0, avg_rating: 0, total_reviews: 0, total_complaints: 0 });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedTour, setSelectedTour] = useState<any | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [loadingTourDetails, setLoadingTourDetails] = useState(false);

  useEffect(() => {
    fetchTours();
    fetchStats();
  }, [page, search]);

  const fetchTours = async () => {
    try {
      setLoading(true);
      const data = await api.getAllToursAdmin({
        search,
        page,
        limit: 20
      });
      setTours(data.tours || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Error fetching tours:', error);
      toast.error('Failed to load tours');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await api.getTourStatsAdmin();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleViewTour = async (tourId: number) => {
    setLoadingTourDetails(true);
    try {
      const tour = await api.getTourByIdAdmin(tourId);
      setSelectedTour(tour);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Error fetching tour details:', error);
      toast.error('Failed to load tour details');
    } finally {
      setLoadingTourDetails(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tours</CardTitle>
            <Navigation className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">+{stats.last_30_days} in last 30 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.avg_rating ? Number(stats.avg_rating).toFixed(1) : '0.0'}
            </div>
            <p className="text-xs text-muted-foreground">{stats.total_reviews} reviews</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Complaints</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.total_complaints}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vendors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_vendors}</div>
            <p className="text-xs text-muted-foreground">Active vendors</p>
          </CardContent>
        </Card>
      </div>

      {/* Tours Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Tours Management</CardTitle>
              <CardDescription>Manage all tours, reviews, and complaints</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Input
                placeholder="Search tours..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-12 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            </div>
          ) : tours.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Navigation className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>No tours found</p>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tour</TableHead>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Business</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Schedules</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Reviews</TableHead>
                      <TableHead>Complaints</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tours.map((tour) => (
                      <TableRow key={tour.id}>
                        <TableCell>
                          <div className="font-medium">{tour.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {tour.number_of_days} {tour.number_of_days === 1 ? 'day' : 'days'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{tour.vendor_name || 'N/A'}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="font-medium">{tour.business_name || 'N/A'}</div>
                            {tour.business_is_blocked && (
                              <Badge variant="destructive" className="text-xs">Blocked</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <Navigation className="h-3 w-3" />
                            <span>{tour.from_location}</span>
                            <span>→</span>
                            <MapPin className="h-3 w-3" />
                            <span>{tour.to_location}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{formatPrice(tour.price_per_seat)}</div>
                          <div className="text-xs text-muted-foreground">per seat</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge variant={tour.active_schedules > 0 ? 'default' : 'secondary'}>
                              {tour.active_schedules}/{tour.total_schedules}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-medium">
                              {tour.avg_rating ? Number(tour.avg_rating).toFixed(1) : '0.0'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{tour.review_count || 0}</Badge>
                        </TableCell>
                        <TableCell>
                          {tour.complaint_count > 0 ? (
                            <Badge variant="destructive">{tour.complaint_count}</Badge>
                          ) : (
                            <Badge variant="outline">0</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewTour(tour.id)}
                            disabled={loadingTourDetails}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Tour Detail Modal */}
      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedTour?.title}</DialogTitle>
            <DialogDescription>
              Complete tour details, schedules, reviews, and complaints
            </DialogDescription>
          </DialogHeader>
          {loadingTourDetails ? (
            <div className="py-12 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            </div>
          ) : selectedTour ? (
            <div className="space-y-6">
              {/* Tour Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Tour Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Vendor</p>
                      <p className="font-bold">{selectedTour.vendor_name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Business</p>
                      <p className="font-bold">{selectedTour.business_name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">From</p>
                      <p className="font-bold">{selectedTour.from_location}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">To</p>
                      <p className="font-bold">{selectedTour.to_location}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Price per Seat</p>
                      <p className="font-bold">{formatPrice(selectedTour.price_per_seat)} {selectedTour.currency}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Duration</p>
                      <p className="font-bold">{selectedTour.number_of_days} {selectedTour.number_of_days === 1 ? 'day' : 'days'}</p>
                    </div>
                  </div>
                  {selectedTour.description && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Description</p>
                      <p className="text-sm">{selectedTour.description}</p>
                    </div>
                  )}
                  {selectedTour.booking_stats && (
                    <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Bookings</p>
                        <p className="text-xl font-bold">{selectedTour.booking_stats.total_bookings || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Seats Booked</p>
                        <p className="text-xl font-bold">{selectedTour.booking_stats.total_seats_booked || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                        <p className="text-xl font-bold">{formatPrice(selectedTour.booking_stats.total_revenue || 0)}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Schedules */}
              {selectedTour.schedules && selectedTour.schedules.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Tour Schedules</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {selectedTour.schedules.map((schedule: any) => (
                        <div key={schedule.schedule_id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-4">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium">
                                {format(new Date(schedule.start_date), 'MMM dd, yyyy')} - {format(new Date(schedule.end_date), 'MMM dd, yyyy')}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {schedule.available_seats} of {schedule.total_seats} seats available
                              </p>
                            </div>
                          </div>
                          <Badge variant={schedule.status === 'active' ? 'default' : 'secondary'}>
                            {schedule.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Reviews */}
              {selectedTour.reviews && selectedTour.reviews.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Star className="h-5 w-5 text-yellow-500" />
                      Reviews ({selectedTour.reviews.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 max-h-64 overflow-y-auto">
                      {selectedTour.reviews.map((review: any) => (
                        <div key={review.id} className="p-3 border rounded-lg">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={review.user_avatar} />
                                <AvatarFallback>{review.user_name?.[0]}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-sm">{review.user_name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {format(new Date(review.created_at), 'MMM dd, yyyy')}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={`review-${review.id}-star-${i}`}
                                  className={`h-4 w-4 ${
                                    i < review.rating
                                      ? "fill-yellow-400 text-yellow-400"
                                      : "text-muted-foreground"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{review.comment}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Complaints */}
              {selectedTour.complaints && selectedTour.complaints.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-red-500" />
                      Complaints ({selectedTour.complaints.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 max-h-64 overflow-y-auto">
                      {selectedTour.complaints.map((complaint: any) => (
                        <div key={complaint.id} className="p-3 border rounded-lg border-red-200 bg-red-50 dark:bg-red-900/10">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={complaint.user_avatar} />
                                <AvatarFallback>{complaint.user_name?.[0]}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-sm">{complaint.user_name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {format(new Date(complaint.created_at), 'MMM dd, yyyy')}
                                </p>
                              </div>
                            </div>
                            <Badge
                              variant={
                                complaint.status === 'pending' ? 'destructive' :
                                complaint.status === 'resolved' ? 'default' :
                                complaint.status === 'in_progress' ? 'secondary' : 'outline'
                              }
                            >
                              {complaint.status}
                            </Badge>
                          </div>
                          <p className="font-semibold text-sm mb-1">{complaint.subject}</p>
                          <p className="text-sm text-muted-foreground mb-2">{complaint.description}</p>
                          {complaint.admin_response && (
                            <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">Admin Response:</p>
                              <p className="text-xs text-muted-foreground">{complaint.admin_response}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => window.open(`/single-tour/${selectedTour.id}`, '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Tour Page
                </Button>
                <Button onClick={() => setShowDetailModal(false)}>Close</Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
