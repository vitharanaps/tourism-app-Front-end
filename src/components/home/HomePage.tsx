import React from 'react'
import  HeroSection  from '../home/HeroSection'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Eye } from 'lucide-react'

import { generateData } from '../../lib/mockData'
import ListingCard  from '../common/ListingCard'
import Link from 'next/link'

const mockData = generateData(8);

export default function HomePage() {
  const featuredListings = mockData.listings.slice(0, 4);

  return (
    <div className="bg-background">
      <HeroSection />
      
      {/* Featured Listings */}
      <section className="py-16 bg-gray-50 dark:bg-gray-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Featured Experiences
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover handpicked experiences from our top-rated vendors around the world
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Button variant="outline" size="lg" asChild>
              <Link href="/explore">
                <Eye className="h-4 w-4 mr-2" />
                View All Listings
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Explore by Category
            </h2>
            <p className="text-lg text-muted-foreground">
              Find exactly what you're looking for
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Hotels & Stays', description: 'Comfortable accommodations', icon: '🏨', color: 'from-blue-500 to-blue-600' },
              { name: 'Restaurants', description: 'Local cuisines & fine dining', icon: '🍽️', color: 'from-orange-500 to-orange-600' },
              { name: 'Activities & Tours', description: 'Adventures and experiences', icon: '🎯', color: 'from-green-500 to-green-600' },
              { name: 'Vehicle Rentals', description: 'Cars, bikes, and more', icon: '🚗', color: 'from-purple-500 to-purple-600' }
            ].map((category) => (
              <Card key={category.name} className="group hover:shadow-lg transition-all cursor-pointer overflow-hidden">
                <div className={`h-32 bg-gradient-to-br ${category.color} flex items-center justify-center`}>
                  <span className="text-4xl">{category.icon}</span>
                </div>
                <CardHeader>
                  <CardTitle className="text-xl">{category.name}</CardTitle>
                  <p className="text-muted-foreground">{category.description}</p>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Become a Vendor CTA */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Share Your Business with the World
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of vendors who are growing their business with TourismHub.
          </p>
          <Button size="lg" variant="secondary" className="w-full md:w-auto" asChild>
            <Link href="/signup">Become a Vendor</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
