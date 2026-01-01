
"use client"
import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/common/PageHeader';
import ListingCard from '@/components/common/ListingCard';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Listing } from '@/types';
import { Loader2 } from 'lucide-react';

export default function UserWishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWishlist() {
      try {
        const data = await api.getWishlist();
        const mappedListings: Listing[] = data.map((item: any) => ({
          id: item.id,
          vendorId: item.vendor_id,
          title: item.title,
          description: item.description,
          type: item.type,
          price: parseFloat(item.price),
          currency: item.currency || 'USD',
          images: item.images || [],
          location: {
            address: item.address,
            city: item.city,
            country: item.country,
            coordinates: {
              lat: item.lat,
              lng: item.lng,
            }
          },
          amenities: item.amenities || [],
          rating: 4.5, // Placeholder
          reviewCount: 0, // Placeholder
          attributes: {},
          availability: true,
          createdAt: new Date(item.created_at),
          updatedAt: new Date(item.updated_at || item.created_at)
        }));
        setWishlistItems(mappedListings);
      } catch (err) {
        console.error("Failed to fetch wishlist", err);
      } finally {
        setLoading(false);
      }
    }
    fetchWishlist();
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8" /></div>;

  return (
    <div className="bg-background">
      <PageHeader
        title="My Wishlist"
        subtitle="Your saved listings for future adventures."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {wishlistItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistItems.map(listing => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <h3 className="text-xl font-semibold">Your wishlist is empty</h3>
            <p className="text-muted-foreground mt-2">Save your favorite places to visit them later.</p>
            <Button asChild className="mt-4">
              <Link href="/explore">Explore Listings</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
