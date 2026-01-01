export type UserRole = 'user' | 'businessOwner' | 'admin' | 'manager';

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  avatar?: string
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

export interface Listing {
  id: string
  vendorId: string
  vendor?: Vendor
  title: string
  description: string
  type: 'hotel' | 'restaurant' | 'vehicle' | 'activity'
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
  createdAt: Date
  updatedAt: Date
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
