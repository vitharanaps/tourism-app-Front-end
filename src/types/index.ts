export type UserRole = 'user' | 'businessOwner' | 'admin' | 'manager';

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  avatar?: string
  avatar_url?: string
  phone?: string
  address?: string
  city?: string
  country?: string
  verified: boolean
  createdAt: Date
}

export interface Vendor extends User {
  businessName: string
  businessType: 'hotel' | 'restaurant' | 'vehicle' | 'activity'
  businessDescription: string
  businessAddress: string
  businessPhone: string
  businessEmail: string
  businessLicense?: string
  verified: boolean
  rating: number
  totalReviews: number
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description?: string;
  is_active: boolean;
  display_order: number;
  parent_id?: number | null;
  amenities?: string[];
  date_type?: 'range' | 'single' | 'none';
  has_booking_flow?: boolean;
  price_unit?: string;
  allows_reviews_without_booking?: boolean;
}

export interface Listing {
  id: string
  vendorId: string
  vendor?: Partial<Vendor>
  title: string
  description: string
  type: 'hotel' | 'restaurant' | 'vehicle' | 'activity' | 'tour'
  price: number
  currency: string
  images: string[]
  location: {
    address: string
    city: string
    country: string
    coordinates: {
      lat: number
      lng: number
    }
  }
  attributes: Record<string, any>
  availability: boolean
  rating: number
  reviewCount: number
  amenities: string[]
  today_views?: number
  order_count?: number
  is_active?: boolean
  has_booking_flow?: boolean
  date_type?: 'range' | 'single' | 'none'
  business_name?: string
  business_description?: string
  business_city?: string
  business_phone?: string
  business_email?: string
  createdAt: Date
  updatedAt: Date
  viewsCount?: number;
  bookingCount?: number;
  price_unit?: string;
  // Tour-specific fields
  tour_start_location?: string;
  tour_end_location?: string;
  tour_start_date?: string;
  tour_end_date?: string;
  tour_capacity?: number;
  booked_seats?: number;
  schedule_id?: number;
  allows_reviews_without_booking?: boolean;
  business_is_blocked?: boolean;
  business_badge?: string;
}

export interface Booking {
  id: string
  userId: string
  vendorId: string
  listingId: string
  listing?: Listing
  checkIn?: Date
  checkOut?: Date
  guests: number
  totalPrice: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  paymentStatus: 'pending' | 'paid' | 'refunded'
  specialRequests?: string
  createdAt: Date
}

export interface Review {
  id: string
  userId: string
  user?: User
  listingId: string
  bookingId: string
  rating: number
  comment: string
  createdAt: Date
}

export interface Message {
  id: string
  senderId: string
  sender?: User
  receiverId: string
  receiver?: User
  content: string
  type: 'text' | 'image' | 'file'
  read: boolean
  createdAt: Date
}

export interface Conversation {
  id: string
  participants: string[]
  lastMessage?: Message
  lastMessageAt: Date
  listingId?: string
  listing?: Listing
}


export interface CreateListingFormData {
  title: string;
  price: number;
  currency: string;
  price_unit: string;
  description: string;
  category_id: string;
  subcategory_id: string | null;
  images: File[];
}
