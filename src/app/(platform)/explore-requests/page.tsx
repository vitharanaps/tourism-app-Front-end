"use client";
import React, { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Navigation,
  Plus,
  Clock,
  MessageSquare,
  Eye,
  ChevronLeft,
  Layers,
  Loader2,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";

export default function ExploreRequestsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("open");
  const [locationFilter, setLocationFilter] = useState("");
  const [startDateFrom, setStartDateFrom] = useState("");
  const [startDateTo, setStartDateTo] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const itemsPerPage = 12;

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.getCategories();
        setCategories(response || []);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };
    fetchCategories();
  }, []);

  const fetchRequests = useCallback(async (page: number, append: boolean = false) => {
    if (!append) setLoading(true);

    try {
      const params: any = {
        page,
        limit: itemsPerPage,
        status: statusFilter === "all" ? undefined : statusFilter,
      };

      if (searchQuery) params.search = searchQuery;
      if (locationFilter) params.start_location = locationFilter;
      if (startDateFrom) params.start_date_from = startDateFrom;
      if (startDateTo) params.start_date_to = startDateTo;
      if (categoryId && categoryId !== "all") params.category_id = categoryId;
      if (sortBy) params.sort = sortBy;

      const result = await api.getTourRequests(params);

      if (append) {
        setRequests((prev) => [...prev, ...result.requests]);
      } else {
        setRequests(result.requests);
      }

      setTotal(result.totalCount);
      setHasMore(result.requests.length === itemsPerPage);
    } catch (error) {
      console.error("Failed to fetch tour requests:", error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, locationFilter, startDateFrom, startDateTo, categoryId, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
    fetchRequests(1, false);
  }, [searchQuery, statusFilter, locationFilter, startDateFrom, startDateTo, categoryId, sortBy]);

  const loadMore = () => {
    if (!hasMore || loading) return;
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchRequests(nextPage, true);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 rounded-full"
                onClick={() => router.back()}
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <div className="flex-1 min-w-0">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Guest Ideas
                </h1>
                <p className="text-muted-foreground mt-2">
                  Browse travel requirements from guests and submit your proposals
                </p>
              </div>
            </div>
            {user && (
              <Link href="/create-request">
                <Button className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20">
                  <Plus className="h-4 w-4 mr-2" />
                  Post Your Idea
                </Button>
              </Link>
            )}
          </div>

          {/* Filters */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm mt-8 border border-gray-100 dark:border-gray-800">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search ideas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-11"
                />
              </div>

              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Filter by place..."
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="pl-9 h-11"
                />
              </div>

              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger className="h-11">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="All Categories" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id.toString()}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-50 dark:border-gray-800">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Looking from</label>
                <Input
                  type="date"
                  value={startDateFrom}
                  onChange={(e) => setStartDateFrom(e.target.value)}
                  className="h-11"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Looking to</label>
                <Input
                  type="date"
                  value={startDateTo}
                  onChange={(e) => setStartDateTo(e.target.value)}
                  className="h-11"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Sort by</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Sort order" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                    <SelectItem value="budget_low">Budget: Low to High</SelectItem>
                    <SelectItem value="budget_high">Budget: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {(locationFilter || startDateFrom || startDateTo || statusFilter !== "open" || categoryId !== "all") && (
              <div className="mt-4 flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setLocationFilter("");
                    setStartDateFrom("");
                    setStartDateTo("");
                    setStatusFilter("open");
                    setCategoryId("all");
                  }}
                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                >
                  Reset all filters
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        {loading && requests.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-3xl shadow-sm">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
            <p className="mt-4 text-muted-foreground font-medium">Discovering ideas...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-dashed border-gray-200 dark:border-gray-800">
            <Navigation className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-xl font-semibold">No guest ideas found</p>
            <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
              Try adjusting your filters or be the first to post a new travel idea!
            </p>
             <Button
              variant="outline"
              className="mt-6"
              onClick={() => {
                setLocationFilter("");
                setSearchQuery("");
                setCategoryId("all");
                setStatusFilter("open");
              }}
            >
              Clear all filters
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between px-2">
              <p className="text-sm font-medium text-gray-500">
                Showing <span className="text-gray-900 dark:text-white">{requests.length}</span> of <span className="text-gray-900 dark:text-white">{total}</span> ideas
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {requests.map((request) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card
                    className="h-full hover:shadow-xl transition-all duration-300 cursor-pointer border-none shadow-md bg-white dark:bg-gray-900 overflow-hidden group"
                    onClick={() => router.push(`/tour-request/${request.id}`)}
                  >
                    <div className="h-1.5 bg-gradient-to-r from-blue-500 to-indigo-500" />
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg font-bold leading-tight group-hover:text-blue-600 transition-colors">
                          {request.title}
                        </CardTitle>
                        <Badge
                          className={`shrink-0 ${request.status === "open"
                            ? "bg-green-100 text-green-700 hover:bg-green-100"
                            : request.status === "in_progress"
                              ? "bg-blue-100 text-blue-700 hover:bg-blue-100"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-100"
                            }`}
                        >
                          {request.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      {request.category_name && (
                        <div className="flex items-center gap-1.5 mt-2">
                          <Badge variant="secondary" className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-none font-medium px-2 py-0">
                            {request.category_name}
                          </Badge>
                        </div>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-4 pt-0">
                      <div className="grid grid-cols-2 gap-3 pb-4 border-b border-gray-50 dark:border-gray-800">
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Place</p>
                          <div className="flex items-center gap-1.5 text-sm font-medium">
                            <MapPin className="h-3.5 w-3.5 text-blue-500" />
                            <span className="truncate">{request.start_location}</span>
                          </div>
                        </div>
                        <div className="space-y-1 text-right">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Looking Date</p>
                          <div className="flex items-center justify-end gap-1.5 text-sm font-medium">
                            <Calendar className="h-3.5 w-3.5 text-blue-500" />
                            <span>{format(new Date(request.start_date), "MMM dd")}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <Users className="h-4 w-4 text-gray-400" />
                          </div>
                          <span className="text-sm font-medium">{request.number_of_people} Guests</span>
                        </div>

                        {request.budget_min || request.budget_max ? (
                          <div className="flex items-center gap-1.5">
                            <DollarSign className="h-4 w-4 text-emerald-500" />
                            <span className="font-bold text-emerald-600">
                              {request.budget_min && request.budget_max
                                ? `${formatPrice(request.budget_min)} - ${formatPrice(request.budget_max)}`
                                : request.budget_min
                                  ? `From ${formatPrice(request.budget_min)}`
                                  : `Up to ${formatPrice(request.budget_max)}`}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground font-medium italic">Budget Negotiable</span>
                        )}
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">
                          {request.description.replace(/<[^>]*>/g, '')}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-50 dark:border-gray-800">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1.5 text-sm font-bold text-blue-600">
                            <MessageSquare className="h-4 w-4" />
                            <span>{request.bid_count || 0} {request.bid_count === 1 ? 'Proposal' : 'Proposals'}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-sm font-medium text-gray-400">
                            <Eye className="h-4 w-4" />
                            <span>{request.views_count || 0}</span>
                          </div>
                        </div>
                        <div className="text-[10px] font-medium text-gray-400 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {hasMore && (
              <div className="text-center mt-12 pb-8">
                <Button
                  onClick={loadMore}
                  variant="outline"
                  disabled={loading}
                  className="h-11 px-8 rounded-full border-2 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all"
                >
                  {loading ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Loading more...</>
                  ) : "Show more ideas"}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
