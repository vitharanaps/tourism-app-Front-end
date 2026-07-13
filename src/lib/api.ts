// src/lib/api.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Helper to handle API requests
async function fetchClient(endpoint: string, options: RequestInit = {}) {
  const url = `${API_URL}${endpoint}`;

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const config: RequestInit = {
    ...options,
    headers,
  };

  // Include credentials for session cookies
  config.credentials = "include";

  const response = await fetch(url, config);

  if (!response.ok) {
    let errorMessage = "API request failed";
    let errorBody: any = null;
    let responseText = '';

    try {
      responseText = await response.text();
      if (responseText) {
        try {
          errorBody = JSON.parse(responseText);
          // Handle different error response formats
          errorMessage = errorBody.message || errorBody.error || errorBody.errorMessage || errorMessage;
        } catch (jsonError) {
          // If not valid JSON, use the text as error message
          errorMessage = responseText || response.statusText || `HTTP ${response.status}`;
        }
      } else {
        errorMessage = response.statusText || `HTTP ${response.status}`;
      }
    } catch (parseError) {
      // If response is not JSON, use status text
      errorMessage = response.statusText || `HTTP ${response.status}`;
    }

    // Create a more descriptive error with status code
    const error = new Error(errorMessage);
    (error as any).status = response.status;
    (error as any).statusText = response.statusText;
    (error as any).body = errorBody;
    (error as any).responseText = responseText;

    // Log for debugging: 4xx as warn, 5xx as error (avoid red console for expected auth/access issues)
    if (response.status >= 500) {
      console.error('API Error:', response.status, url, errorMessage);
    } else if (response.status === 401) {
      console.warn('API 401 Not authenticated:', url);
    } else if (response.status === 403) {
      console.warn('API 403 Access denied:', url);
    } else {
      console.warn('API', response.status, url, errorMessage);
    }

    throw error;
  }

  return response.json();
}

export const api = {
  // Listings
  getListings: async (params?: Record<string, string>) => {
    const searchParams = new URLSearchParams(params).toString();
    return fetchClient(`/api/listings?${searchParams}`);
  },

  getListing: async (id: string) => {
    return fetchClient(`/api/listings/${id}`);
  },

  getExploreListings: async (params?: Record<string, any>) => {
    // Filter out undefined values
    const filteredParams: Record<string, string> = {};
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
          filteredParams[key] = params[key].toString();
        }
      });
    }
    const searchParams = new URLSearchParams(filteredParams).toString();
    return fetchClient(`/api/listings/explore?${searchParams}`);
  },

  getUniqueCities: async () => {
    return fetchClient("/api/listings/cities");
  },

  // Bookings
  createBooking: async (data: any) => {
    return fetchClient("/api/bookings", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getUserBookings: async () => {
    return fetchClient("/api/bookings");
  },

  // User
  updateProfile: async (data: FormData) => {
    const url = `${API_URL}/api/user/profile`;
    const response = await fetch(url, {
      method: "PUT",
      body: data,
      credentials: "include",
      // Content-Type handled automatically
    });
    if (!response.ok) throw new Error("Failed to update profile");
    return response.json();
  },

  getWishlist: async () => {
    return fetchClient("/api/user/wishlist");
  },

  toggleWishlist: async (listingId: string | number, action: 'add' | 'remove') => {
    return fetchClient("/api/user/wishlist", {
      method: "POST",
      body: JSON.stringify({ listingId, action }),
    });
  },

  getUserStats: async () => {
    return fetchClient("/api/user/stats");
  },

  // Vendor
  createVendorListing: async (data: FormData) => {
    const url = `${API_URL}/api/vendor/listings`;
    const response = await fetch(url, {
      method: "POST",
      body: data,
      credentials: "include", // Important for cookies
      // Do NOT set Content-Type header, browser acts it automatically
    });

    if (!response.ok) {
      const errorBody = await response.json();
      throw new Error(errorBody.message || "API request failed");
    }
    return response.json();
  },

  getVendorListings: async (params?: { businessId?: string | number }) => {
    const searchParams = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/vendor/listings?${searchParams}`);
  },

  toggleListingStatus: async (listingId: string, is_active: boolean) => {
    return fetchClient(`/api/listings/${listingId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ is_active }),
    });
  },

  updateVendorListing: async (listingId: string, data: FormData) => {
    const url = `${API_URL}/api/vendor/listings/${listingId}`;
    const response = await fetch(url, {
      method: "PUT",
      body: data,
      credentials: "include",
    });
    if (!response.ok) {
      const errorBody = await response.json();
      throw new Error(errorBody.message || "API request failed");
    }
    return response.json();
  },

  deleteVendorListing: async (listingId: string) => {
    return fetchClient(`/api/vendor/listings/${listingId}`, {
      method: "DELETE",
    });
  },

  getPresignedUrl: async (fileName: string, contentType: string) => {
    return fetchClient("/api/uploads/b2-presign", {
      method: "POST",
      body: JSON.stringify({ fileName, contentType }),
    });
  },

  sendUserRequest: async (data: {
    listingId: string;
    startDate: string;
    endDate: string;
    guests: number;
    nights: number;
    message: string;
  }) => {
    return fetchClient("/api/booking/request", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getRequestStatus: async (listingId: string) => {
    return fetchClient(`/api/booking/status/${listingId}`);
  },

  // Vendor offers/requests (for vendor dashboard)
  getVendorRequests: async (params?: { businessId?: string | number }) => {
    const searchParams = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/booking/dashboard?${searchParams}`);
  },

  // Vendor bookings
  getVendorBookings: async (params?: { businessId?: string | number }) => {
    if (params?.businessId) {
      return fetchClient(`/api/booking/vendor/bookings?businessId=${params.businessId}`);
    }
    return fetchClient(`/api/booking/vendor/bookings`);
  },

  // Vendor statistics (cancellation rate, etc.)
  getVendorStats: async () => {
    return fetchClient(`/api/vendor/stats`);
  },

  getUserRequests: async () => {
    return fetchClient("/api/booking/user-requests");
  },

  sendVendorOffer: async (data: {
    request_id: number;
    offered_start: string;
    offered_end: string;
    offered_quantity: number;
    offered_price: number;
    offer_message: string;
  }) => {
    return fetchClient("/api/booking/offer", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  acceptOffer: async (offerId: string, paymentMethod: string) => {
    return fetchClient(`/api/booking/offers/${offerId}/accept`, {
      method: "PATCH",
      body: JSON.stringify({ paymentMethod }),
    });
  },


  // Chat
  initChat: async (vendorId: string | number, listingId?: string | number | null, tourRequestId?: string | number) => {
    return fetchClient("/api/chat/init", {
      method: "POST",
      body: JSON.stringify({ vendorId, listingId: listingId || null, tourRequestId }),
    });
  },

  getMyChats: async (params?: { businessId?: string | number }) => {
    const searchParams = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/chat/my-chats?${searchParams}`);
  },

  getChatMessages: async (chatId: string | number) => {
    return fetchClient(`/api/chat/${chatId}/messages`);
  },

  sendMessage: async (chatId: string | number, content: string) => {
    return fetchClient("/api/chat/message", {
      method: "POST",
      body: JSON.stringify({ chatId, content }),
    });
  },

  deleteChat: async (chatId: string | number) => {
    return fetchClient(`/api/chat/${chatId}`, {
      method: "DELETE",
    });
  },

  getChatDetails: async (chatId: string | number) => {
    return fetchClient(`/api/chat/${chatId}`);
  },

  blockChatUser: async (chatId: string | number) => {
    return fetchClient(`/api/chat/${chatId}/block`, {
      method: "POST",
    });
  },

  unblockChatUser: async (chatId: string | number) => {
    return fetchClient(`/api/chat/${chatId}/unblock`, {
      method: "POST",
    });
  },

  // Reviews
  addReview: async (data: { listingId?: string; tourId?: string; rating: number; comment: string; bookingId?: string }) => {
    return fetchClient("/api/reviews", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getListingReviews: async (listingId: string, page: number = 1, limit: number = 10, sortBy: string = 'newest') => {
    return fetchClient(`/api/reviews/listing/${listingId}?page=${page}&limit=${limit}&sortBy=${sortBy}`);
  },

  getTourReviews: async (tourId: string, page: number = 1, limit: number = 10, sortBy: string = 'newest') => {
    return fetchClient(`/api/reviews/tour/${tourId}?page=${page}&limit=${limit}&sortBy=${sortBy}`);
  },

  getEligibleBookings: async (listingId?: string, tourId?: string) => {
    if (tourId) {
      return fetchClient(`/api/reviews/eligible/tour/${tourId}`);
    }
    return fetchClient(`/api/reviews/eligible/listing/${listingId}`);
  },

  checkBookingReviewStatus: async (bookingId: string | number) => {
    return fetchClient(`/api/reviews/booking/${bookingId}/status`);
  },

  getVendorReviews: async (params?: { businessId?: string | number; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/reviews/vendor?${searchParams}`);
  },

  // Complaints
  createComplaint: async (data: { bookingId?: string; tourId?: string; listingId?: string; complaintType?: string; subject: string; description: string }) => {
    return fetchClient("/api/complaints", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getMyComplaints: async () => {
    return fetchClient("/api/complaints/my");
  },

  getVendorComplaints: async (params?: { businessId?: string | number; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/complaints/vendor?${searchParams}`);
  },

  // Businesses
  getMyBusinesses: async () => {
    return fetchClient("/api/businesses/my");
  },

  getBusinessByIdPublic: async (businessId: string | number) => {
    return fetchClient(`/api/businesses/${businessId}/public`);
  },

  getBusinessBySlugPublic: async (slug: string) => {
    return fetchClient(`/api/businesses/slug/${slug}/public`);
  },

  createBusiness: async (data: any) => {
    return fetchClient("/api/businesses", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getBusinessStats: async (businessId: string | number) => {
    return fetchClient(`/api/businesses/${businessId}/stats`);
  },

  getBusinessStaff: async (businessId: string | number) => {
    return fetchClient(`/api/businesses/${businessId}/staff`);
  },

  addBusinessStaff: async (data: { businessId: number; email: string; role: string }) => {
    return fetchClient("/api/businesses/staff", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  removeBusinessStaff: async (businessId: string | number, userId: string | number) => {
    return fetchClient(`/api/businesses/${businessId}/staff/${userId}`, { method: "DELETE" });
  },

  updateBusiness: async (businessId: number | string, data: any) => {
    // If data is FormData, do not use fetchClient which forces application/json
    if (data instanceof FormData) {
      const url = `${API_URL}/api/businesses/${businessId}`;
      const response = await fetch(url, {
        method: "PUT",
        body: data,
        credentials: "include",
      });
      if (!response.ok) {
        const errorBody = await response.json();
        throw new Error(errorBody.message || "Failed to update business");
      }
      return response.json();
    }

    return fetchClient(`/api/businesses/${businessId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  refreshBusinessRate: async (businessId: number | string) => {
    return fetchClient(`/api/businesses/${businessId}/refresh-rate`, {
      method: "POST",
    });
  },

  uploadFile: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    // Assuming there's a general upload endpoint, or we use a specific one.
    // If no general endpoint, we might need to rely on the business update handling it if we change it to FormData.
    // But my controller expects JSON fields.
    // Let's assume for now we have a /api/upload endpoint or similar.
    // If not, I'll need to create one or use a specific business upload.
    // Let's check for existing upload endpoints.
    return fetchClient("/api/upload", {
      method: "POST",
      body: formData,
    });
  },

  deleteBusiness: async (businessId: string | number) => {
    return fetchClient(`/api/businesses/${businessId}`, {
      method: "DELETE",
    });
  },

  // Tours
  createTour: async (data: FormData) => {
    const url = `${API_URL}/api/tours`;
    const response = await fetch(url, {
      method: "POST",
      body: data,
      credentials: "include",
      // Do NOT set Content-Type header, browser acts it automatically for FormData
    });

    if (!response.ok) {
      const errorBody = await response.json();
      throw new Error(errorBody.message || "API request failed");
    }
    return response.json();
  },

  addTourSchedule: async (tourId: string, data: any) => {
    return fetchClient(`/api/tours/${tourId}/schedules`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getVendorTours: async (params?: { businessId?: string | number }) => {
    if (params?.businessId) {
      return fetchClient(`/api/tours/vendor/me?businessId=${params.businessId}`);
    }
    return fetchClient("/api/tours/vendor/me");
  },

  getExploreTours: async (params?: Record<string, any>) => {
    const filteredParams: Record<string, string> = {};
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
          filteredParams[key] = params[key].toString();
        }
      });
    }
    const searchParams = new URLSearchParams(filteredParams).toString();
    return fetchClient(`/api/tours/explore?${searchParams}`);
  },

  getTours: async () => {
    return fetchClient("/api/tours");
  },

  getTourByListingId: async (listingId: string) => {
    return fetchClient(`/api/tours/listing/${listingId}`);
  },

  getTourById: async (tourId: string) => {
    return fetchClient(`/api/tours/${tourId}`);
  },

  // TOUR_SEAT_BOOKING_DISABLED – stubs; re-enable real implementations when reusing tour seat booking
  bookTourSeats: async (_data: { tourScheduleId: number; seats: number; totalPrice: number; currency: string }) => {
    throw new Error("Tour seat booking is temporarily disabled");
  },
  getTourBookings: async () => [] as any,
  getVendorTourBookings: async () => [] as any,
  getTourSchedules: async () => [] as any,
  // Original implementations (uncomment and remove stubs above when re-enabling):
  // bookTourSeats: async (data) => fetchClient("/api/tour-bookings", { method: "POST", body: JSON.stringify(data) });
  // getTourBookings: async () => fetchClient("/api/tour-bookings/my-bookings");
  // getVendorTourBookings: async (params) => fetchClient(`/api/tour-bookings/vendor?${new URLSearchParams(params as any)}`);
  // getTourSchedules: async (tourId) => fetchClient(`/api/tour-bookings/schedules/${tourId}`);

  updateTour: async (tourId: string | number, data: FormData) => {
    const url = `${API_URL}/api/tours/${tourId}`;
    const response = await fetch(url, {
      method: "PUT",
      body: data,
      credentials: "include",
    });

    if (!response.ok) {
      const errorBody = await response.json();
      throw new Error(errorBody.message || "API request failed");
    }
    return response.json();
  },

  // Featured
  toggleFeaturedListing: async (listingId: string, is_featured: boolean, duration?: number) => {
    return fetchClient(`/api/vendor/listings/${listingId}/feature`, {
      method: "PATCH",
      body: JSON.stringify({ is_featured, duration }),
    });
  },

  // Vendor Earnings & Payouts (10% commission, 90% to vendor). Optional fromDate, toDate (YYYY-MM-DD) for billing range.
  getVendorEarnings: async (params?: { businessId?: string; fromDate?: string; toDate?: string }) => {
    const search: Record<string, string> = {};
    if (params?.businessId) search.businessId = params.businessId;
    if (params?.fromDate) search.fromDate = params.fromDate;
    if (params?.toDate) search.toDate = params.toDate;
    const sp = new URLSearchParams(search).toString();
    return fetchClient(`/api/vendor/earnings${sp ? `?${sp}` : ""}`);
  },
  getVendorPayouts: async () => fetchClient("/api/vendor/payouts"),

  // Home - Featured Listings
  getHomeFeaturedListings: async () => {
    return fetchClient("/api/listings/home/featured");
  },

  getViewedItemsDetails: async (items: Array<{ id: string | number; type: 'listing' | 'tour' }>) => {
    return fetchClient("/api/listings/viewed", {
      method: "POST",
      body: JSON.stringify({ items }),
    });
  },


  // Booking & Offer Actions
  cancelOffer: async (offerId: string | number) => {
    return fetchClient(`/api/bookingFlow/offers/${offerId}/cancel`, {
      method: "PATCH",
    });
  },

  cancelBooking: async (bookingId: string | number, body?: { reason?: string }) => {
    return fetchClient(`/api/bookings/${bookingId}/cancel`, {
      method: "PATCH",
      body: body?.reason != null ? JSON.stringify({ reason: body.reason }) : undefined,
    });
  },

  appealBooking: async (bookingId: string | number) => {
    return fetchClient(`/api/bookings/${bookingId}/appeal`, {
      method: "PATCH",
    });
  },

  updateBookingPaymentStatus: async (bookingId: string | number, status: 'paid') => {
    return fetchClient(`/api/bookings/${bookingId}/payment-status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  // Categories
  getCategories: async (params?: Record<string, any>) => {
    const searchParams = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/categories?${searchParams}`);
  },

  getAllCategoriesAdmin: async () => {
    return fetchClient("/api/categories/admin/all");
  },

  getCategoryById: async (id: string | number) => {
    return fetchClient(`/api/categories/${id}`);
  },

  createCategory: async (data: {
    name: string;
    slug: string;
    icon: string;
    description?: string;
    display_order?: number;
    amenities?: string[];
    date_type?: 'range' | 'single' | 'none';
    has_booking_flow?: boolean;
    parent_id?: number | null;
    price_unit?: string;
    allows_reviews_without_booking?: boolean;
  }) => {
    return fetchClient("/api/categories/admin", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateCategory: async (id: string | number, data: {
    name?: string;
    slug?: string;
    icon?: string;
    description?: string;
    is_active?: boolean;
    display_order?: number;
    amenities?: string[];
    date_type?: 'range' | 'single' | 'none';
    has_booking_flow?: boolean;
    parent_id?: number | null;
    price_unit?: string;
    allows_reviews_without_booking?: boolean;
  }) => {
    return fetchClient(`/api/categories/admin/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  deleteCategory: async (id: string | number) => {
    return fetchClient(`/api/categories/admin/${id}`, {
      method: "DELETE",
    });
  },

  reorderCategories: async (orders: Array<{ id: number; display_order: number }>) => {
    return fetchClient("/api/categories/admin/reorder", {
      method: "PATCH",
      body: JSON.stringify({ orders }),
    });
  },

  // Admin User Management
  getAllUsersAdmin: async (params?: { search?: string; role?: string; status?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/admin/users?${searchParams}`);
  },

  getUserStatsAdmin: async () => {
    return fetchClient("/api/admin/users/stats");
  },

  getUserByIdAdmin: async (id: string | number) => {
    return fetchClient(`/api/admin/users/${id}`);
  },

  updateUserAdmin: async (id: string | number, data: { name?: string; email?: string; role?: string }) => {
    return fetchClient(`/api/admin/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  blockUser: async (id: string | number) => {
    return fetchClient(`/api/admin/users/${id}/block`, {
      method: "PATCH",
    });
  },

  unblockUser: async (id: string | number) => {
    return fetchClient(`/api/admin/users/${id}/unblock`, {
      method: "PATCH",
    });
  },

  deleteUserAdmin: async (id: string | number) => {
    return fetchClient(`/api/admin/users/${id}`, {
      method: "DELETE",
    });
  },

  // Admin Business Management
  getAllBusinessesAdmin: async (params?: { search?: string; page?: number; limit?: number }) => {
    const filteredParams: any = {};
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof typeof params];
        if (value !== undefined && value !== null && value !== '') {
          filteredParams[key] = value;
        }
      });
    }
    const searchParams = new URLSearchParams(filteredParams).toString();
    return fetchClient(`/api/admin/businesses?${searchParams}`);
  },

  getBusinessStatsAdmin: async () => {
    return fetchClient("/api/admin/businesses/stats");
  },

  getBusinessByIdAdmin: async (id: string | number) => {
    return fetchClient(`/api/admin/businesses/${id}`);
  },

  updateBusinessAdmin: async (id: string | number, data: { name?: string; description?: string; type?: string; badge?: string | null }) => {
    return fetchClient(`/api/admin/businesses/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  blockBusinessAdmin: async (id: string | number) => {
    return fetchClient(`/api/admin/businesses/${id}/block`, {
      method: "PATCH",
    });
  },

  unblockBusinessAdmin: async (id: string | number) => {
    return fetchClient(`/api/admin/businesses/${id}/unblock`, {
      method: "PATCH",
    });
  },

  approveBusinessAdmin: async (id: string | number) => {
    return fetchClient(`/api/admin/businesses/${id}/approve`, {
      method: "PATCH",
    });
  },

  rejectBusinessAdmin: async (id: string | number) => {
    return fetchClient(`/api/admin/businesses/${id}/reject`, {
      method: "PATCH",
    });
  },

  deleteBusinessAdmin: async (id: string | number) => {
    return fetchClient(`/api/admin/businesses/${id}`, {
      method: "DELETE",
    });
  },

  // Admin Listing Management
  getAllListingsAdmin: async (params?: { search?: string; category_id?: string | number; page?: number; limit?: number }) => {
    const filteredParams: any = {};
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof typeof params];
        if (value !== undefined && value !== null && value !== '') {
          filteredParams[key] = value;
        }
      });
    }
    const searchParams = new URLSearchParams(filteredParams).toString();
    return fetchClient(`/api/admin/listings?${searchParams}`);
  },

  getListingStatsAdmin: async () => {
    return fetchClient("/api/admin/listings/stats");
  },

  getListingByIdAdmin: async (id: string | number) => {
    return fetchClient(`/api/admin/listings/${id}`);
  },

  updateListingAdmin: async (id: string | number, data: { title?: string; description?: string; price?: number; category_id?: number }) => {
    return fetchClient(`/api/admin/listings/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  toggleListingActive: async (id: string | number, is_active: boolean) => {
    return fetchClient(`/api/admin/listings/${id}/toggle-active`, {
      method: "PATCH",
      body: JSON.stringify({ is_active }),
    });
  },

  deleteListingAdmin: async (id: string | number) => {
    return fetchClient(`/api/admin/listings/${id}`, {
      method: "DELETE",
    });
  },

  // Admin Tour Management
  getAllToursAdmin: async (params?: { search?: string; vendor_id?: string | number; business_id?: string | number; page?: number; limit?: number }) => {
    const filteredParams: any = {};
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof typeof params];
        if (value !== undefined && value !== null && value !== '') {
          filteredParams[key] = value;
        }
      });
    }
    const searchParams = new URLSearchParams(filteredParams).toString();
    return fetchClient(`/api/admin/tours?${searchParams}`);
  },

  getTourStatsAdmin: async () => {
    return fetchClient("/api/admin/tours/stats");
  },

  getTourByIdAdmin: async (id: string | number) => {
    return fetchClient(`/api/admin/tours/${id}`);
  },

  // Admin Booking Management
  getAllBookingsAdmin: async (params?: { search?: string; booking_type?: string; status?: string; page?: number; limit?: number }) => {
    const filteredParams: any = {};
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof typeof params];
        if (value !== undefined && value !== null && value !== '') {
          filteredParams[key] = value;
        }
      });
    }
    const searchParams = new URLSearchParams(filteredParams).toString();
    return fetchClient(`/api/admin/bookings?${searchParams}`);
  },

  /** Admin: mark an appealed booking as refund granted */
  grantRefundAdmin: async (bookingId: string | number) => {
    return fetchClient(`/api/admin/bookings/${bookingId}/grant-refund`, { method: "PATCH" });
  },

  /** Admin: commission & payouts */
  getCommissionAdmin: async (params?: { vendorId?: string; businessId?: string; fromDate?: string; toDate?: string }) => {
    const sp = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/admin/commission?${sp}`);
  },
  /** Admin: weekly bill – system charge (auto-generated) */
  getWeeklySystemChargeAdmin: async (params?: { fromDate?: string; toDate?: string }) => {
    const sp = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/admin/commission/weekly-system-charge${sp ? `?${sp}` : ""}`);
  },
  /** Admin: weekly bill – payable to vendor (auto-generated per vendor per week) */
  getWeeklyVendorPayoutAdmin: async (params?: { fromDate?: string; toDate?: string }) => {
    const sp = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/admin/commission/weekly-vendor-payout${sp ? `?${sp}` : ""}`);
  },
  /** Admin: payable to system (10%) broken down by business */
  getPayableToSystemByBusinessAdmin: async (params?: { fromDate?: string; toDate?: string }) => {
    const sp = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/admin/commission/payable-to-system-by-business${sp ? `?${sp}` : ""}`);
  },
  getPayoutsAdmin: async (params?: { fromDate?: string; toDate?: string }) => {
    const sp = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/payouts/admin?${sp}`);
  },

  getPayoutsVendor: async (params?: { fromDate?: string; toDate?: string }) => {
    const sp = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/payouts/vendor?${sp}`);
  },

  downloadPayoutPDF: async (vendorId: number | string, weekStart: string, businessId?: number | string) => {
    let url = `${API_URL}/api/payouts/pdf?vendorId=${vendorId}&weekStart=${weekStart}`;
    if (businessId) url += `&businessId=${businessId}`;
    // For file download, we often handle it by opening a new window or creating an anchor tag, 
    // but if we want to handle auth headers, we might need a fetch with blob.
    // However, since we use sessions/cookies, opening a window might work if cookies are same-site.
    // Safest with JWT/Session in headers is fetch-blob.
    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) throw new Error("Failed to download PDF");

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = `payout_${vendorId}_${weekStart.substring(0, 10)}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(downloadUrl);
    document.body.removeChild(a);
  },
  createPayoutAdmin: async (data: { vendorId: number; businessId?: number; periodStart: string; periodEnd: string; totalAmount: number; commissionAmount: number; payoutAmount: number; currency?: string; notes?: string }) => {
    return fetchClient("/api/admin/payouts", { method: "POST", body: JSON.stringify(data) });
  },
  markPayoutPaidAdmin: async (payoutId: string | number) => {
    return fetchClient(`/api/admin/payouts/${payoutId}/paid`, { method: "PATCH" });
  },

  // Admin Chat Management
  getAllChatsAdmin: async (params?: { search?: string; page?: number; limit?: number }) => {
    const filteredParams: any = {};
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof typeof params];
        if (value !== undefined && value !== null && value !== '') {
          filteredParams[key] = value;
        }
      });
    }
    const searchParams = new URLSearchParams(filteredParams).toString();
    return fetchClient(`/api/admin/chats?${searchParams}`);
  },

  // Admin Dashboard Stats
  getDashboardStatsAdmin: async () => {
    return fetchClient("/api/admin/dashboard/stats");
  },

  // Tour Requests (Custom Tour Requirements)
  createTourRequest: async (data: {
    title: string;
    description: string;
    start_date: string;
    end_date?: string;
    travel_duration_days?: number;
    start_location: string;
    end_location?: string;
    itinerary: Array<{ location: string; days: number; notes?: string }>;
    vehicle_type?: string;
    number_of_people: number;
    special_requirements?: string;
    budget_min?: number;
    budget_max?: number;
    currency?: string;
    expires_at?: string;
    category_id?: number;
  }) => {
    return fetchClient("/api/tour-requests", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getTourRequests: async (params?: {
    status?: string;
    search?: string;
    min_budget?: number;
    max_budget?: number;
    start_location?: string;
    start_date_from?: string;
    start_date_to?: string;
    page?: number;
    limit?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          searchParams.append(key, String(value));
        }
      });
    }
    return fetchClient(`/api/tour-requests?${searchParams.toString()}`);
  },

  getTourRequestById: async (id: string | number) => {
    return fetchClient(`/api/tour-requests/${id}`);
  },

  updateTourRequest: async (id: string | number, data: {
    title?: string;
    description?: string;
    start_date?: string;
    end_date?: string | null;
    travel_duration_days?: number;
    start_location?: string;
    end_location?: string | null;
    itinerary?: Array<{ location: string; days: number; notes?: string }>;
    vehicle_type?: string | null;
    number_of_people?: number;
    special_requirements?: string | null;
    budget_min?: number | null;
    budget_max?: number | null;
    currency?: string;
    category_id?: number | null;
  }) => {
    return fetchClient(`/api/tour-requests/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  getUserTourRequests: async () => {
    return fetchClient("/api/tour-requests/user/my-requests");
  },

  updateTourRequestStatus: async (id: string | number, status: string) => {
    return fetchClient(`/api/tour-requests/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  // Tour Request Bids
  createBid: async (requestId: string | number, data: {
    business_id?: number;
    bid_amount: number;
    currency?: string;
    short_note: string;
    detailed_proposal?: string;
    proposed_itinerary?: any;
  }) => {
    return fetchClient(`/api/tour-requests/${requestId}/bids`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getBidsByRequestId: async (requestId: string | number) => {
    return fetchClient(`/api/tour-requests/${requestId}/bids`);
  },

  getVendorBids: async (params?: { businessId?: string | number }) => {
    const searchParams = new URLSearchParams();
    if (params?.businessId) {
      searchParams.append("businessId", String(params.businessId));
    }
    return fetchClient(`/api/tour-requests/vendor/my-bids?${searchParams.toString()}`);
  },

  selectBid: async (requestId: string | number, bidId: number) => {
    return fetchClient(`/api/tour-requests/${requestId}/select-bid`, {
      method: "POST",
      body: JSON.stringify({ bidId }),
    });
  },

  acceptBid: async (bidId: string | number) => {
    return fetchClient(`/api/tour-requests/bids/${bidId}/accept`, {
      method: 'POST',
    });
  },

  cancelBid: async (bidId: string | number, cancelReason: string) => {
    return fetchClient(`/api/tour-requests/bids/${bidId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ cancelReason }),
    });
  },

  withdrawBid: async (bidId: string | number) => {
    return fetchClient(`/api/tour-requests/bids/${bidId}/withdraw`, {
      method: "POST",
    });
  }
};
