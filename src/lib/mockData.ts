import { faker } from '@faker-js/faker';
import { Listing, User, Vendor, Review, Booking, Conversation, Message } from '../types';

// --- User & Vendor Generation ---
export const createMockUser = (role: 'user' | 'businessOwner' | 'admin' = 'user'): User => ({
  id: faker.string.uuid(),
  email: faker.internet.email(),
  name: faker.person.fullName(),
  role: role as any,
  avatar: faker.image.avatar(),
  phone: faker.phone.number(),
  verified: faker.datatype.boolean(0.8),
  createdAt: faker.date.past({ years: 2 }),
});

export const createMockVendor = (): Vendor => {
  const user = createMockUser('businessOwner') as Vendor;
  const businessType = faker.helpers.arrayElement(['hotel', 'restaurant', 'vehicle', 'activity'] as const);
  
  return {
    ...user,
    businessName: faker.company.name(),
    businessType,
    businessDescription: faker.lorem.paragraph(),
    businessAddress: faker.location.streetAddress(true),
    businessPhone: faker.phone.number(),
    businessEmail: faker.internet.email(),
    verified: true,
    rating: faker.number.float({ min: 3.5, max: 5, precision: 0.1 }),
    totalReviews: faker.number.int({ min: 10, max: 500 }),
  };
};

// --- Listing Generation ---
export const createMockListing = (vendor: Vendor): Listing => {
  const type = vendor.businessType;
  const titleTemplates = {
    hotel: `Luxury Stay at ${faker.company.name()}`,
    restaurant: `${faker.company.name()} - Authentic Cuisine`,
    vehicle: `Rent a ${faker.vehicle.manufacturer()} ${faker.vehicle.model()}`,
    activity: `${faker.word.adjective()} ${faker.word.noun()} Tour in ${faker.location.city()}`,
  };

  return {
    id: faker.string.uuid(),
    vendorId: vendor.id,
    vendor,
    title: titleTemplates[type],
    description: faker.lorem.paragraphs(3),
    type,
    price: faker.number.int(type === 'hotel' ? { min: 80, max: 500 } : { min: 20, max: 200 }),
    currency: 'USD',
    images: Array.from({ length: 5 }, () => faker.image.urlLoremFlickr({ category: type, width: 1280, height: 720 })),
    location: {
      address: faker.location.streetAddress(),
      city: faker.location.city(),
      country: faker.location.country(),
      coordinates: {
        lat: parseFloat(faker.location.latitude().toFixed(6)),
        lng: parseFloat(faker.location.longitude().toFixed(6)),
      },
    },
    attributes: {
      ...(type === 'hotel' && { rooms: faker.number.int({ min: 1, max: 5 }), beds: faker.number.int({ min: 1, max: 8 }) }),
      ...(type === 'vehicle' && { seats: faker.number.int({ min: 2, max: 7 }), fuelType: faker.vehicle.fuel() }),
      ...(type === 'restaurant' && { cuisine: faker.commerce.department() }),
      ...(type === 'activity' && { duration: `${faker.number.int({ min: 1, max: 8 })} hours` }),
    },
    availability: faker.datatype.boolean(0.9),
    rating: faker.number.float({ min: 3.5, max: 5, precision: 0.1 }),
    reviewCount: faker.number.int({ min: 5, max: 300 }),
    amenities: faker.helpers.arrayElements(['WiFi', 'Parking', 'Pool', 'AC', 'Pet Friendly', 'Gym'], faker.number.int({ min: 2, max: 5 })),
    createdAt: faker.date.past({ years: 1 }),
    updatedAt: faker.date.recent(),
  };
};

// --- Review Generation ---
export const createMockReview = (listing: Listing, user: User): Review => ({
  id: faker.string.uuid(),
  userId: user.id,
  user,
  listingId: listing.id,
  bookingId: faker.string.uuid(),
  rating: faker.number.int({ min: 3, max: 5 }),
  comment: faker.lorem.paragraph(),
  createdAt: faker.date.past({ years: 1 }),
});

// --- Booking Generation ---
export const createMockBooking = (listing: Listing, user: User): Booking => ({
  id: faker.string.uuid(),
  userId: user.id,
  vendorId: listing.vendorId,
  listingId: listing.id,
  listing,
  checkIn: faker.date.soon({ days: 30 }),
  checkOut: faker.date.soon({ days: 37 }),
  guests: faker.number.int({ min: 1, max: 5 }),
  totalPrice: listing.price * 3,
  status: faker.helpers.arrayElement(['confirmed', 'pending', 'completed', 'cancelled'] as const),
  paymentStatus: faker.helpers.arrayElement(['paid', 'pending', 'refunded'] as const),
  createdAt: faker.date.past(),
});

// --- Chat Generation ---
export const createMockMessage = (sender: User, receiver: User): Message => ({
    id: faker.string.uuid(),
    senderId: sender.id,
    sender,
    receiverId: receiver.id,
    receiver,
    content: faker.lorem.sentence(),
    type: 'text',
    read: faker.datatype.boolean(),
    createdAt: faker.date.recent(),
});

export const createMockConversation = (user: User, vendor: Vendor, listing: Listing): Conversation => {
    const lastMessage = createMockMessage(faker.helpers.arrayElement([user, vendor]), faker.helpers.arrayElement([user, vendor]));
    return {
        id: faker.string.uuid(),
        participants: [user.id, vendor.id],
        lastMessage,
        lastMessageAt: lastMessage.createdAt,
        listingId: listing.id,
        listing,
    };
};


// --- Data Generation Functions ---
export const generateData = (count: number = 10) => {
  const users = Array.from({ length: count }, () => createMockUser());
  const vendors = Array.from({ length: count }, () => createMockVendor());
  const listings = vendors.flatMap(vendor => Array.from({ length: faker.number.int({min: 1, max: 5}) }, () => createMockListing(vendor)));
  const reviews = listings.flatMap(listing => Array.from({ length: faker.number.int({min: 3, max: 15}) }, () => createMockReview(listing, faker.helpers.arrayElement(users))));
  const bookings = users.flatMap(user => Array.from({ length: faker.number.int({min: 0, max: 3}) }, () => createMockBooking(faker.helpers.arrayElement(listings), user)));
  const conversations = users.flatMap(user => Array.from({ length: faker.number.int({min: 0, max: 2}) }, () => createMockConversation(user, faker.helpers.arrayElement(vendors), faker.helpers.arrayElement(listings))));

  return { users, vendors, listings, reviews, bookings, conversations };
};
