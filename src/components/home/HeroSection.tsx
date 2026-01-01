"use client"
import React from "react";
import { Button } from "../ui/button";
import { Search, MapPin, Users } from "lucide-react";
import Image from "next/image";
import { useTheme } from "next-themes";

export default function HeroSection() {
  const { theme } = useTheme();

  return (
    <section className="relative">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/hero-background.jpg" // Add your image in /public folder
          alt="Hero background"
          layout="fill"
          objectFit="cover"
          className="opacity-60 dark:opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/80 via-blue-800/70 to-indigo-900/80 dark:from-black/70 dark:to-gray-900/90" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 text-white">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6 drop-shadow-lg">
            Discover Your Next
            <span className="block text-yellow-300">Adventure</span>
          </h1>
          <p className="text-xl md:text-2xl mb-10 text-white/90 max-w-2xl mx-auto">
            From stunning stays to epic experiences, book your perfect trip with trusted local vendors.
          </p>

          {/* Search Form */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              {/* Destination */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                  <MapPin className="h-4 w-4 mr-1" />
                  Where to?
                </label>
                <input
                  type="text"
                  placeholder="City, destination, or property"
                  className="w-full px-3 py-3 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white"
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  Category
                </label>
                <select className="w-full px-3 py-3 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white">
                  <option>Hotels</option>
                  <option>Restaurants</option>
                  <option>Tours</option>
                  <option>Vehicles</option>
                  <option>Events</option>
                </select>
              </div>

              {/* Search Button */}
              <Button className="w-full h-[48px] py-3 text-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white">
                <Search className="h-5 w-5 mr-2" />
                Search
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
