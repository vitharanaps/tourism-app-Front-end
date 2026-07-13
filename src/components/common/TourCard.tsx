"use client"
import React from 'react';
import { Card, CardContent, CardHeader } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Star, MapPin, Calendar, Users, Navigation, Clock, Heart, MessageSquare } from 'lucide-react';
import { formatPrice } from '../../lib/utils';
import { Listing } from '../../types';
import Link from 'next/link';
import Image from 'next/image';
import { useWishlist } from '../../contexts/WishlistContext';
import { useSocket } from '../../contexts/SocketContext';
import { BusinessBadge } from './BusinessBadge';

interface TourCardProps {
  listing: Listing;
}

export default function TourCard({ listing }: TourCardProps) {
  const { openChat } = useSocket();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const isInWishlist = wishlistIds.has(Number(listing.id));

  const handleChat = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openChat(
      listing.vendorId,
      listing.id,
      listing.vendor?.businessName || "Tour Operator"
    );
  };

  const availableSeats = listing.tour_capacity
    ? Math.max(0, listing.tour_capacity - (listing.booked_seats || 0))
    : 0;

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Card className="group hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden flex flex-col h-full border-2 hover:border-teal-300 dark:hover:border-teal-700">
      <div className="relative h-56 overflow-hidden">
        <Link href={`/single-tour/${listing.id}`}>
          <Image
            src={listing.images[0] || '/placeholder-tour.jpg'}
            alt={listing.title}
            fill
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 bg-white/90 dark:bg-gray-800/90 hover:bg-white dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-red-500 rounded-full h-10 w-10 shadow-lg transition-all backdrop-blur-sm z-10"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(listing.id);
          }}
        >
          <Heart className={`h-5 w-5 ${isInWishlist ? 'fill-red-500 text-red-500' : ''}`} />
        </Button>
        <Badge className="absolute top-3 left-3 bg-teal-500 text-white capitalize shadow-lg border-0 text-xs font-bold px-3 py-1">
          Tour
        </Badge>
        {availableSeats > 0 && (
          <Badge className="absolute bottom-3 right-3 bg-white/95 dark:bg-gray-800/95 text-teal-700 dark:text-teal-300 border-2 border-teal-200 dark:border-teal-700 shadow-lg text-xs font-bold backdrop-blur-sm px-3 py-1">
            {availableSeats} {availableSeats === 1 ? 'Seat' : 'Seats'} Left
          </Badge>
        )}
        {availableSeats === 0 && (
          <Badge className="absolute bottom-3 right-3 bg-red-500 text-white shadow-lg text-xs font-bold px-3 py-1">
            Sold Out
          </Badge>
        )}
      </div>

      <CardHeader className="pb-3 space-y-3 px-5 pt-5">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/single-tour/${listing.id}`} className="flex-1 min-w-0">
            <h3 className="text-lg font-black line-clamp-2 text-gray-900 dark:text-white hover:text-teal-600 dark:hover:text-teal-400 transition-colors">
              {listing.title}
            </h3>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 rounded-full shrink-0"
            onClick={handleChat}
            title="Chat with operator"
          >
            <MessageSquare className="h-4 w-4" />
          </Button>
        </div>

        {/* Route Information */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Navigation className="h-4 w-4 text-teal-600 shrink-0" />
          <span className="font-semibold text-gray-700 dark:text-gray-300">{listing.tour_start_location || listing.location.city}</span>
          <span className="text-teal-600">→</span>
          <MapPin className="h-4 w-4 text-teal-600 shrink-0" />
          <span className="font-semibold text-gray-700 dark:text-gray-300">{listing.tour_end_location || 'Destination'}</span>
        </div>

        {/* Schedule Dates */}
        {listing.tour_start_date && (
          <div className="flex items-center gap-2 text-sm bg-teal-50 dark:bg-teal-900/20 px-3 py-2 rounded-lg">
            <Calendar className="h-4 w-4 text-teal-600 shrink-0" />
            <div className="flex-1">
              <span className="font-semibold text-gray-900 dark:text-white">
                {formatDate(listing.tour_start_date)}
              </span>
              {listing.tour_end_date && listing.tour_end_date !== listing.tour_start_date && (
                <>
                  <span className="mx-2 text-muted-foreground">-</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {formatDate(listing.tour_end_date)}
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Capacity & Availability */}
        <div className="flex items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-4 w-4" />
            <span className="font-medium">
              {listing.tour_capacity ? `${availableSeats} / ${listing.tour_capacity} seats` : 'Seats available'}
            </span>
          </div>
          {listing.rating > 0 && (
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-bold text-sm">{listing.rating.toFixed(1)}</span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-0 px-5 pb-5 flex-grow flex flex-col justify-between">
        <div className="space-y-3">
          {/* Price */}
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-2xl font-black text-teal-600 dark:text-teal-400">
                {formatPrice(listing.price)}
              </div>
              <div className="text-xs text-muted-foreground font-medium">per seat</div>
            </div>
            {(listing.bookingCount ?? 0) > 0 && (
              <div className="text-right">
                <div className="text-xs text-muted-foreground">Booked</div>
                <div className="text-sm font-bold text-teal-600">{listing.bookingCount}</div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 overflow-hidden border-t pt-3">
            <div className="text-xs text-muted-foreground truncate flex items-center gap-2">
              by <span className="font-semibold text-gray-900 dark:text-white truncate max-w-[120px]">
                {listing.vendor?.businessName || listing.business_name || 'Operator'}
              </span>
              <BusinessBadge badgeType={listing.business_badge} className="h-4" />
            </div>
            <div className="flex items-center gap-1.5 bg-yellow-50 dark:bg-yellow-900/10 px-2 py-0.5 rounded-full shrink-0">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span className="font-bold text-[10px] text-yellow-700 dark:text-yellow-500">{listing.rating > 0 ? listing.rating.toFixed(1) : 'New'}</span>
            </div>
          </div>
        </div>

        <Link href={`/single-tour/${listing.id}`} className="w-full mt-4">
          <Button
            className="w-full font-black shadow-lg hover:shadow-xl transition-all text-base bg-teal-600 hover:bg-teal-700 text-white"
            size="lg"
            disabled={availableSeats === 0}
          >
            {availableSeats === 0 ? 'Sold Out' : 'View & Book Seats'}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
