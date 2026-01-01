"use client"
import React, { useEffect, useState } from 'react'

import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Switch } from '../ui/switch'
import { useAuth } from '../../contexts/AuthContext'
import { useWishlist } from '../../contexts/WishlistContext'
import { useSocket } from '../../contexts/SocketContext'

import {
  MapPin,
  Search,
  User,
  Menu,
  Bell,
  MessageCircle,
  Heart,
  Calendar,
  Sun,
  Moon
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useTheme } from 'next-themes'

export function Header() {
  const { user, logout } = useAuth()
  const { wishlistIds } = useWishlist()
  const { unreadCount } = useSocket()
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  console.log("user", user);

  useEffect(() => {
    setMounted(true);
  }, []);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      // Optionally clear any local user state and redirect
      window.location.href = "/";
    } catch (e) {
      console.error(e);
    }
  };


  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <MapPin className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">TourismHub</span>
          </Link>

          {/* Search Bar - Hidden on mobile */}
          <div className="hidden md:flex items-center flex-1 max-w-lg mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search destinations, hotels, activities..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <div className="flex items-center space-x-2">
              <Sun className="h-4 w-4 text-gray-500" />
              {mounted && (
                <Switch
                  checked={theme === 'dark'}
                  onCheckedChange={() => setTheme(theme === "dark" ? "light" : "dark")}
                />
              )}
              <Moon className="h-4 w-4 text-gray-500" />
            </div>

            {user ? (
              <>
                {/* Desktop Menu */}
                <div className="hidden md:flex items-center space-x-3">
                  {(user?.role === 'businessOwner' || user?.role === 'manager') && (
                    <Link href="/vendordashboard">
                      <Button variant="ghost" size="sm">
                        Dashboard
                      </Button>
                    </Link>
                  )}

                  {user.role === 'admin' && (
                    <Link href="/admindashboard">
                      <Button variant="ghost" size="sm">
                        Admin Panel
                      </Button>
                    </Link>
                  )}

                  <Link href="/userBooking">
                    <Button variant="ghost" size="sm">
                      <Calendar className="h-4 w-4 mr-2" />
                      Bookings
                    </Button>
                  </Link>

                  <Link href="/userWishlist">
                    <Button variant="ghost" size="sm" className="relative">
                      <Heart className="h-4 w-4 mr-2" />
                      Wishlist
                      {wishlistIds.size > 0 && (
                        <Badge className="ml-2 h-5 w-5 p-0 text-xs flex items-center justify-center">
                          {wishlistIds.size}
                        </Badge>
                      )}
                    </Button>
                  </Link>

                  <Link href={
                    (user?.role === 'businessOwner' || user?.role === 'manager' || user?.role === 'admin')
                      ? "/vendordashboard?tab=messages"
                      : "/vendorMessage"
                  }>
                    <Button variant="ghost" size="sm" className="relative">
                      <MessageCircle className="h-4 w-4" />
                      {unreadCount > 0 && (
                        <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs flex items-center justify-center animate-pulse">
                          {unreadCount}
                        </Badge>
                      )}
                    </Button>
                  </Link>

                  <Button variant="ghost" size="sm">
                    <Bell className="h-4 w-4" />
                  </Button>

                  <div className="flex items-center space-x-2">
                    <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {user?.name?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{user.name}</span>
                    <Badge variant={user?.role === 'admin' ? 'destructive' : 'secondary'}>
                      {user?.role}
                    </Badge>
                  </div>

                  <Button variant="outline" size="sm"
                    onClick={handleLogout}
                  >
                    Sign Out
                  </Button>
                </div>

                {/* Mobile menu button */}
                <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                  {isMobileMenuOpen ? <div className="h-5 w-5 text-xl font-bold">✕</div> : <Menu className="h-5 w-5" />}
                </Button>
              </>
            ) : (
              <>
                {/* User is not logged in */}
                <div className="hidden md:flex items-center space-x-3">
                  <Link href="/become-vendor">
                    <Button variant="ghost" size="sm">
                      Become a Vendor
                    </Button>
                  </Link>
                  <Link href="/sign-in">
                    <Button variant="outline" size="sm">
                      Sign In
                    </Button>
                  </Link>
                </div>

                {/* Mobile - Show minimal items */}
                <div className="md:hidden flex items-center space-x-2">
                  <Button variant="ghost" size="sm">
                    <Search className="h-5 w-5" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                    <Menu className="h-5 w-5" />
                  </Button>
                </div>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-4 space-y-4 shadow-lg absolute w-full left-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search destinations..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          {user ? (
            <div className="space-y-3 flex flex-col">
              <div className="flex items-center space-x-2 pb-3 border-b dark:border-gray-700">
                <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{user.name}</p>
                  <Badge variant="secondary" className="text-[10px]">{user.role}</Badge>
                </div>
              </div>

              {(user?.role === 'businessOwner' || user?.role === 'manager') && (
                <Link href="/vendordashboard" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">
                    Dashboard
                  </Button>
                </Link>
              )}

              {user.role === 'admin' && (
                <Link href="/admin/dashboard" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">
                    Admin Panel
                  </Button>
                </Link>
              )}

              <Link href="/userBooking" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  Bookings
                </Button>
              </Link>

              <Link href="/userWishlist" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start">
                  <Heart className="h-4 w-4 mr-2" />
                  Wishlist
                  {wishlistIds.size > 0 && (
                    <Badge className="ml-2 h-5 w-5 p-0 text-xs flex items-center justify-center">
                      {wishlistIds.size}
                    </Badge>
                  )}
                </Button>
              </Link>

              <Link href={
                (user?.role === 'businessOwner' || user?.role === 'manager' || user?.role === 'admin')
                  ? "/vendordashboard?tab=messages"
                  : "/vendorMessage"
              } onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Messages
                  {unreadCount > 0 && (
                    <Badge className="ml-2 h-5 w-5 p-0 text-xs flex items-center justify-center animate-pulse bg-blue-600 text-white">
                      {unreadCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              <Button variant="outline" className="w-full justify-center mt-2" onClick={handleLogout}>
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="space-y-3 flex flex-col">
              <Link href="/become-vendor" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start">
                  Become a Vendor
                </Button>
              </Link>
              <Link href="/sign-in" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="default" className="w-full justify-center">
                  Sign In
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
