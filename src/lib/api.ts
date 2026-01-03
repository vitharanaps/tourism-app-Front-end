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
    const errorBody = await response.json();
    throw new Error(errorBody.message || "API request failed");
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

  // Vendor offers (for future vendor dashboard)
  getVendorRequests: async (params?: { businessId?: string | number }) => {
    const searchParams = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/booking/dashboard?${searchParams}`);
  },

  getVendorBookings: async (params?: { businessId?: string | number }) => {
    const searchParams = new URLSearchParams(params as any).toString();
    return fetchClient(`/api/booking/vendor/bookings?${searchParams}`);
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
  initChat: async (vendorId: string | number, listingId: string | number) => {
    return fetchClient("/api/chat/init", {
      method: "POST",
      body: JSON.stringify({ vendorId, listingId }),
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

  // Reviews
  addReview: async (data: { listingId: string; rating: number; comment: string; bookingId?: string }) => {
    return fetchClient("/api/reviews", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getListingReviews: async (listingId: string, page: number = 1, limit: number = 10, sortBy: string = 'newest') => {
    return fetchClient(`/api/reviews/listing/${listingId}?page=${page}&limit=${limit}&sortBy=${sortBy}`);
  },

  getEligibleBookings: async (listingId: string) => {
    return fetchClient(`/api/reviews/eligible/${listingId}`);
  },

  // Businesses
  getMyBusinesses: async () => {
    return fetchClient("/api/businesses/my");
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

  deleteBusiness: async (businessId: string | number) => {
    return fetchClient(`/api/businesses/${businessId}`, {
      method: "DELETE",
    });
  },

  // Featured
  toggleFeaturedListing: async (listingId: string, is_featured: boolean, duration?: number) => {
    return fetchClient(`/api/vendor/listings/${listingId}/feature`, {
      method: "PATCH",
      body: JSON.stringify({ is_featured, duration }),
    });
  },

  // Home - Featured Listings
  getHomeFeaturedListings: async () => {
    return fetchClient("/api/listings/home/featured");
  },

  // Booking & Offer Actions
  cancelOffer: async (offerId: string | number) => {
    return fetchClient(`/api/bookingFlow/offers/${offerId}/cancel`, {
      method: "PATCH",
    });
  },

  cancelBooking: async (bookingId: string | number) => {
    return fetchClient(`/api/bookings/${bookingId}/cancel`, {
      method: "PATCH",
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

  updateBusinessAdmin: async (id: string | number, data: { name?: string; description?: string; type?: string }) => {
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
  }
};
