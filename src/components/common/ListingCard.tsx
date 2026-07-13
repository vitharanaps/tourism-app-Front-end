"use client"
import React from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Star, MapPin, Heart, MessageSquare, Eye, CalendarCheck, ArrowRight } from 'lucide-react';
import { formatPrice } from '../../lib/utils';
import { Listing } from '../../types';
import Link from 'next/link';
import Image from 'next/image';
import { useWishlist } from '../../contexts/WishlistContext';
import { useSocket } from '../../contexts/SocketContext';
import { BusinessBadge } from './BusinessBadge';

interface ListingCardProps {
  listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const { openChat } = useSocket();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const isInWishlist = wishlistIds.has(Number(listing.id));
  const [imgError, setImgError] = React.useState(false);

  const handleChat = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openChat(listing.vendorId, listing.id, listing.vendor?.businessName || "Property Owner");
  };

  const TYPE_STYLES: Record<string, { badge: string; dot: string }> = {
    hotel:      { badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-300',     dot: 'bg-blue-500' },
    activity:   { badge: 'bg-green-100 text-green-800 dark:bg-green-900/60 dark:text-green-300', dot: 'bg-green-500' },
    restaurant: { badge: 'bg-orange-100 text-orange-800 dark:bg-orange-900/60 dark:text-orange-300', dot: 'bg-orange-500' },
    vehicle:    { badge: 'bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-300', dot: 'bg-purple-500' },
    tour:       { badge: 'bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300',     dot: 'bg-teal-500' },
  };
  const style = TYPE_STYLES[listing.type] || { badge: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300', dot: 'bg-gray-500' };

  const listingLink = listing.type === 'tour' ? `/single-tour/${listing.id}` : `/singleProduct/${listing.id}`;

  const seatsLeft = listing.type === 'tour' && listing.tour_capacity
    ? Math.max(0, (listing.tour_capacity || 0) - (listing.booked_seats || 0))
    : null;

  return (
    <Card className="group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col h-full border-0 shadow-md bg-white dark:bg-gray-900">
      {/* Image */}
      <div className="relative h-52 overflow-hidden">
        <Link href={listingLink}>
          <Image
            src={imgError ? '/placeholder-listing.jpg' : (listing.images[0] || '/placeholder-listing.jpg')}
            alt={listing.title}
            fill
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            onError={() => setImgError(true)}
          />
        </Link>

        {/* Dark gradient at bottom for readability */}
        <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />

        {/* Wishlist button */}
        <button
          className={`absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-110 active:scale-90 ${isInWishlist ? 'bg-red-500 text-white' : 'bg-white/90 dark:bg-gray-800/90 text-gray-600 dark:text-gray-300 hover:text-red-500'}`}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(listing.id); }}
        >
          <Heart className={`h-4 w-4 transition-all ${isInWishlist ? 'fill-white' : ''}`} />
        </button>

        {/* Type badge */}
        <Badge className={`absolute top-3 left-3 ${style.badge} capitalize shadow-sm border-0 text-xs font-bold px-2.5`}>
          {listing.type}
        </Badge>

        {/* Tour seats badge */}
        {seatsLeft !== null && (
          <Badge className={`absolute bottom-3 right-3 text-xs font-bold shadow-md border-0 ${seatsLeft === 0 ? 'bg-red-500 text-white' : 'bg-white/95 dark:bg-gray-800/95 text-gray-900 dark:text-white'}`}>
            {seatsLeft === 0 ? 'Fully Booked' : `${seatsLeft} seats left`}
          </Badge>
        )}

        {/* Chat button on hover */}
        <button
          onClick={handleChat}
          className="absolute bottom-3 left-3 h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-blue-700 hover:scale-110"
          title="Chat with host"
        >
          <MessageSquare className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Content */}
      <CardContent className="flex flex-col flex-1 p-4">
        {/* Location */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1.5">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{listing.location.city}, {listing.location.country}</span>
        </div>

        {/* Title */}
        <Link href={listingLink}>
          <h3 className="text-base font-bold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-2 leading-snug mb-2">
            {listing.title}
          </h3>
        </Link>

        {/* Rating + Metrics */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1">
            <Star className={`h-4 w-4 shrink-0 ${listing.rating > 0 ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
            <span className="font-bold text-sm text-gray-800 dark:text-gray-200">
              {listing.rating > 0 ? listing.rating.toFixed(1) : 'New'}
            </span>
            <span className="text-muted-foreground text-xs">({listing.reviewCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full">
              <Eye className="h-2.5 w-2.5" />{listing.viewsCount || 0}
            </div>
            <div className="flex items-center gap-1 text-[10px] text-green-600 dark:text-green-400 font-bold bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 rounded-full">
              <CalendarCheck className="h-2.5 w-2.5" />{listing.bookingCount || 0}
            </div>
          </div>
        </div>

        {/* Vendor + Price */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className={`h-2 w-2 rounded-full shrink-0 ${style.dot}`} />
            <span className="text-xs text-muted-foreground truncate">{listing.vendor?.businessName || listing.business_name}</span>
            <BusinessBadge badgeType={listing.business_badge} />
          </div>
          <div className="text-right shrink-0 ml-2">
            <span className="text-lg font-black text-blue-600 dark:text-blue-400">{formatPrice(listing.price)}</span>
            {listing.price_unit !== 'fixed' && (
              <span className="text-[11px] text-muted-foreground block leading-tight">/ {listing.price_unit === 'two_portion' ? '2 portions' : listing.price_unit || 'night'}</span>
            )}
          </div>
        </div>

        {/* View Details CTA */}
        <Link href={listingLink} className="mt-3">
          <Button className="w-full font-bold shadow-sm hover:shadow-md transition-all text-sm rounded-xl group/btn bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-blue-600 dark:hover:bg-blue-600 dark:hover:text-white">
            View Details
            <ArrowRight className="h-3.5 w-3.5 ml-1.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
