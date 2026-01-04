"use client"
import React from 'react';

import { Card, CardContent, CardHeader } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Star, MapPin, Heart, MessageSquare, Eye, CalendarCheck } from 'lucide-react';
import { formatPrice } from '../../lib/utils';
import { Listing } from '../../types';
import Link from 'next/link';
import Image from 'next/image';
import { useWishlist } from '../../contexts/WishlistContext';
import { useSocket } from '../../contexts/SocketContext';

interface ListingCardProps {
  listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const { openChat } = useSocket();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const isInWishlist = wishlistIds.has(Number(listing.id));

  const handleChat = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openChat(
      listing.vendorId,
      listing.id,
      listing.vendor?.businessName || "Property Owner"
    );
  };
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'hotel': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300';
      case 'activity': return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';
      case 'restaurant': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300';
      case 'vehicle': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300';
      case 'tour': return 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  return (
    <Card className="group hover:shadow-xl transition-shadow duration-300 cursor-pointer overflow-hidden flex flex-col h-full">
      <div className="relative h-48 sm:h-56 overflow-hidden">
        <Link href={`/singleProduct/${listing.id}`} >
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-white/90 dark:bg-gray-800/90 hover:bg-white dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-red-500 rounded-full h-9 w-9 shadow-md transition-all backdrop-blur-sm"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(listing.id);
          }}
        >
          <Heart className={`h-4 w-4 sm:h-5 sm:w-5 ${isInWishlist ? 'fill-red-500 text-red-500' : ''}`} />
        </Button>
        <Badge className={`absolute top-2 left-2 sm:top-3 sm:left-3 ${getTypeColor(listing.type)} capitalize shadow-sm border-0 text-xs sm:text-sm font-semibold`}>
          {listing.type}
        </Badge>
        {listing.type === 'tour' && listing.tour_capacity && (
          <Badge className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 bg-white/95 dark:bg-gray-800/95 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 shadow-md text-xs font-bold backdrop-blur-sm">
            {Math.max(0, (listing.tour_capacity || 0) - (listing.booked_seats || 0))} seats left
          </Badge>
        )}
      </div>

      <CardHeader className="pb-3 space-y-2 px-4 sm:px-6 pt-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/singleProduct/${listing?.id}`} className="flex-1 min-w-0">
            <h3 className="text-base sm:text-lg font-bold line-clamp-2 text-gray-900 dark:text-white hover:text-primary transition-colors">
              {listing.title}
            </h3>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 sm:h-9 sm:w-9 text-primary hover:bg-primary/10 rounded-full shrink-0"
            onClick={handleChat}
            title="Chat with host"
          >
            <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </div>
        <div className="flex items-center text-xs sm:text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1 flex-shrink-0" />
          <span className="truncate">{listing.location.city}, {listing.location.country}</span>
        </div>
      </CardHeader>

      <CardContent className="pt-0 px-4 sm:px-6 pb-4 flex-grow flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <Star className={`h-4 w-4 sm:h-5 sm:w-5 ${listing.rating > 0 ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'} flex-shrink-0`} />
              <span className="font-bold text-sm sm:text-base text-gray-800 dark:text-gray-200">
                {listing.rating > 0 ? listing.rating.toFixed(1) : 'New'}
              </span>
              <span className="text-muted-foreground text-xs sm:text-sm">({listing.reviewCount} {listing.reviewCount === 1 ? 'review' : 'reviews'})</span>
            </div>

            {/* Engagement Metrics */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground font-medium bg-muted/50 dark:bg-gray-800/50 px-2 py-0.5 rounded-full">
                <Eye className="h-3 w-3" />
                {listing.viewsCount || 0}
              </div>
              <div className="flex items-center gap-1 text-[10px] sm:text-xs text-green-600 dark:text-green-400 font-bold bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">
                <CalendarCheck className="h-3 w-3" />
                {listing.bookingCount || 0}
              </div>
            </div>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <div className="text-xs sm:text-sm text-muted-foreground truncate">
              by <span className="font-medium text-foreground">{listing.vendor?.businessName}</span>
            </div>
            <div className="text-right shrink-0">
              <div className="flex items-baseline gap-1">
                <span className="text-xl sm:text-2xl font-bold text-primary">
                  {formatPrice(listing.price)}
                </span>
                {listing.price_unit !== 'fixed' && (
                  <span className="text-xs sm:text-sm text-muted-foreground font-medium">
                    / {listing.price_unit === 'two_portion' ? 'two portions' : listing.price_unit || 'night'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <Link href={`/singleProduct/${listing.id}`} className="w-full mt-4">
          <Button className="w-full font-bold shadow-md hover:shadow-lg transition-all text-sm sm:text-base" size="sm">
            View Details
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
