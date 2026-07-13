"use client"
import React, { useEffect, useState } from 'react'
import HeroSection from '../home/HeroSection'
import { Button } from '../ui/button'
import { Eye, Hotel, UtensilsCrossed, Zap, Car, Map, Star, ArrowRight, CheckCircle2, Search, CalendarCheck, Lightbulb } from 'lucide-react'
import Link from 'next/link'
import { api } from '../../lib/api'
import HomeFeaturedListings from './HomeFeaturedListings'
import FewIdeasSection from './FewIdeasSection'
import ViewedItemsSection from './ViewedItemsSection'

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  hotel: Hotel,
  restaurant: UtensilsCrossed,
  activity: Zap,
  vehicle: Car,
  tour: Map,
}

const CATEGORY_COLORS: Record<string, string> = {
  hotel:      'from-blue-500 to-blue-600',
  restaurant: 'from-orange-500 to-orange-600',
  activity:   'from-green-500 to-green-600',
  vehicle:    'from-purple-500 to-purple-600',
  tour:       'from-teal-500 to-teal-600',
}

const HOW_IT_WORKS = [
  { step: '01', icon: Search, title: 'Search & Discover', desc: 'Browse thousands of hotels, tours, restaurants and activities from verified local vendors.' },
  { step: '02', icon: CalendarCheck, title: 'Book Instantly', desc: 'Select your dates, confirm your booking and get instant confirmation — no waiting.' },
  { step: '03', icon: Star, title: 'Enjoy & Review', desc: 'Enjoy your amazing experience, then share your review to help other travelers.' },
]

export default function HomePage() {
  const [categories, setCategories] = useState<any[]>([])

  useEffect(() => {
    api.getCategories({ mainOnly: 'true' })
      .then(setCategories)
      .catch(console.error)
  }, [])

  return (
    <div className="bg-background">
      <HeroSection />

      {/* How it Works */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
              Simple Process
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-3">
              How TourismHub Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Three simple steps to your perfect travel experience
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-blue-200 via-blue-400 to-blue-200 dark:from-blue-900 dark:via-blue-600 dark:to-blue-900 z-0" />
            {HOW_IT_WORKS.map((item, i) => (
              <div key={item.step} className="relative z-10 flex flex-col items-center text-center p-8 bg-gray-50/50 dark:bg-gray-900/50 rounded-3xl border border-gray-100 dark:border-gray-800 hover:border-blue-200 dark:hover:border-blue-800 hover:shadow-lg transition-all duration-300 group">
                <div className="h-14 w-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 mb-5 group-hover:scale-110 transition-transform">
                  <item.icon className="h-7 w-7 text-white" />
                </div>
                <span className="text-5xl font-black text-gray-100 dark:text-gray-800 absolute top-5 right-6 select-none">{item.step}</span>
                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Listings (from real DB) */}
      <section className="py-20 bg-gray-50 dark:bg-gray-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="inline-block bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
                Top Picks
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white">Featured Experiences</h2>
              <p className="text-muted-foreground mt-1">Handpicked from our top-rated vendors</p>
            </div>
            <Link href="/explore" className="hidden sm:flex items-center gap-1 text-blue-600 font-bold text-sm hover:gap-2 transition-all">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <HomeFeaturedListings />
          <div className="text-center mt-8 sm:hidden">
            <Button variant="outline" asChild className="rounded-xl">
              <Link href="/explore"><Eye className="h-4 w-4 mr-2" />View All Listings</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Categories — from real API */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
              Browse by Type
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2">Explore by Category</h2>
            <p className="text-muted-foreground">Find exactly what you&apos;re looking for</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {(categories.length > 0 ? categories : [
              { name: 'Hotels & Stays', slug: 'hotel' },
              { name: 'Restaurants', slug: 'restaurant' },
              { name: 'Activities', slug: 'activity' },
              { name: 'Vehicles', slug: 'vehicle' },
              { name: 'Tour Packages', slug: 'tour' },
            ]).slice(0, 10).map((cat: any) => {
              const Icon = CATEGORY_ICONS[cat.slug] || Map
              const gradient = CATEGORY_COLORS[cat.slug] || 'from-gray-500 to-gray-600'
              return (
                <Link key={cat.slug || cat.name} href={`/explore?category=${cat.slug}`}>
                  <div className="group relative flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 hover:border-transparent hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer aspect-square">
                    <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                    <div className={`relative z-10 h-12 w-12 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center shadow-md mb-3 group-hover:scale-110 group-hover:shadow-lg transition-all`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <span className="relative z-10 text-sm font-black text-gray-800 dark:text-gray-200 group-hover:text-white text-center transition-colors leading-tight">
                      {cat.name}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Recently Viewed */}
      <ViewedItemsSection />

      {/* Community Ideas */}
      <FewIdeasSection />

      {/* Become a Vendor CTA */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white text-sm font-bold px-4 py-2 rounded-full border border-white/20 mb-6">
            <Lightbulb className="h-4 w-4 text-yellow-300" />
            For Tourism Businesses
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
            Grow Your Business<br />with TourismHub
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join hundreds of verified local vendors reaching thousands of travelers every day.
          </p>
          <div className="flex flex-wrap gap-4 justify-center mb-10">
            {['Free to join', 'Real-time bookings', 'Direct messaging', 'Analytics dashboard'].map(f => (
              <div key={f} className="flex items-center gap-2 text-white/90 text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4 text-green-300" />{f}
              </div>
            ))}
          </div>
          <Button size="lg" asChild className="bg-white text-blue-700 hover:bg-blue-50 font-black px-10 py-6 rounded-2xl text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all">
            <Link href="/become-vendor">Start for Free <ArrowRight className="ml-2 h-5 w-5" /></Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
