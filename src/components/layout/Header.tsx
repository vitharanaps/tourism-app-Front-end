"use client"
import React, { useEffect, useState } from 'react'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Switch } from '../ui/switch'
import { useAuth } from '../../contexts/AuthContext'
import { useWishlist } from '../../contexts/WishlistContext'
import { useSocket } from '../../contexts/SocketContext'
import { ChatModal } from '../chat/ChatModal'
import { MapPin, Search, Menu, MessageCircle, Heart, Calendar, Sun, Moon, Lightbulb, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import Image from 'next/image'

export function Header() {
  const { user } = useAuth()
  const { wishlistIds } = useWishlist()
  const { unreadCount } = useSocket()
  const { theme, setTheme } = useTheme()
  const pathname = usePathname()
  const router = useRouter()

  const [mounted, setMounted] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [showChatModal, setShowChatModal] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [headerSearch, setHeaderSearch] = useState("")

  useEffect(() => { setMounted(true) }, [])
  useEffect(() => { setIsMobileMenuOpen(false); setIsSearchOpen(false) }, [pathname])

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, { method: "POST", credentials: "include" })
      window.location.href = "/"
    } catch (e) { console.error(e) }
  }

  const handleHeaderSearch = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (headerSearch.trim()) {
      router.push(`/explore?search=${encodeURIComponent(headerSearch.trim())}`)
      setHeaderSearch("")
      setIsSearchOpen(false)
    }
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  const navCls = (href: string) =>
    `font-medium text-sm px-3 py-2 rounded-xl transition-all ${isActive(href)
      ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30'
      : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-800'}`

  return (
    <header className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl shadow-sm border-b border-gray-200/60 dark:border-gray-700/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="h-9 w-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
              <MapPin className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-black text-gray-900 dark:text-white">TourismHub</span>
          </Link>

          {/* Desktop Search */}
          <form onSubmit={handleHeaderSearch} className="hidden lg:flex items-center flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search destinations, hotels, activities..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 bg-gray-50/80 dark:bg-gray-800 text-gray-900 dark:text-white text-sm transition-all outline-none"
              />
            </div>
          </form>

          {/* Nav */}
          <nav className="flex items-center gap-1.5">
            {/* Theme toggle */}
            <div className="hidden sm:flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1.5">
              <Sun className="h-3.5 w-3.5 text-amber-500" />
              {mounted && <Switch checked={theme === 'dark'} onCheckedChange={() => setTheme(theme === "dark" ? "light" : "dark")} className="scale-75" />}
              <Moon className="h-3.5 w-3.5 text-blue-400" />
            </div>

            {user ? (
              <>
                <div className="hidden lg:flex items-center gap-1">
                  {(user?.role === 'businessOwner' || user?.role === 'manager') && (
                    <Link href="/vendordashboard" className={navCls('/vendordashboard')}>Dashboard</Link>
                  )}
                  {user.role === 'admin' && (
                    <Link href="/admindashboard" className={navCls('/admindashboard')}>Admin</Link>
                  )}
                  <Link href="/create-request">
                    <Button size="sm" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl shadow-md hover:scale-105 active:scale-95 transition-all">
                      <Lightbulb className="h-4 w-4 mr-1.5" />Create Idea
                    </Button>
                  </Link>
                  <Link href="/userBooking" className={navCls('/userBooking')}>
                    <Calendar className="h-4 w-4 inline mr-1" />Bookings
                  </Link>
                  <Link href="/userWishlist">
                    <Button variant="ghost" size="sm" className="relative text-gray-700 dark:text-gray-300">
                      <Heart className={`h-4 w-4 transition-all ${wishlistIds.size > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                      {wishlistIds.size > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{wishlistIds.size}</span>
                      )}
                    </Button>
                  </Link>
                  <Button variant="ghost" size="sm" className="relative text-gray-700 dark:text-gray-300" onClick={() => setShowChatModal(true)}>
                    <MessageCircle className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">{unreadCount}</span>
                    )}
                  </Button>
                  {/* User */}
                  <div className="flex items-center gap-2 pl-2 ml-1 border-l border-gray-200 dark:border-gray-700">
                    <Link href="/userProfile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                      <div className="h-8 w-8 rounded-xl overflow-hidden ring-2 ring-blue-500/30">
                        {(user as any)?.avatar_url ? (
                          <Image src={(user as any).avatar_url} alt={user.name} width={32} height={32} className="w-full h-full object-cover" />
                        ) : (
                          <div className="h-full w-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                            <span className="text-white text-sm font-black">{user?.name?.charAt(0)?.toUpperCase()}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-900 dark:text-white leading-tight">{user.name}</span>
                        <span className="text-[10px] text-gray-500 uppercase tracking-wider">{user.role}</span>
                      </div>
                    </Link>
                    <Button variant="outline" size="sm" className="rounded-xl text-xs border-gray-200 dark:border-gray-700" onClick={handleLogout}>Sign Out</Button>
                  </div>
                </div>
                {/* Mobile toggle */}
                <div className="flex items-center lg:hidden gap-1">
                  <Button variant="ghost" size="sm" className={isSearchOpen ? 'text-blue-600' : 'text-gray-600'} onClick={() => { setIsSearchOpen(!isSearchOpen); setIsMobileMenuOpen(false) }}>
                    <Search className="h-5 w-5" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-gray-600" onClick={() => { setIsMobileMenuOpen(!isMobileMenuOpen); setIsSearchOpen(false) }}>
                    {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="hidden lg:flex items-center gap-2">
                  <Link href="/become-vendor" className={navCls('/become-vendor')}>Become a Vendor</Link>
                  <Link href={`/sign-in?redirect=${pathname}`}>
                    <Button size="sm" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-md">Sign In</Button>
                  </Link>
                </div>
                <div className="lg:hidden flex items-center gap-1">
                  <Button variant="ghost" size="sm" className={isSearchOpen ? 'text-blue-600' : 'text-gray-600'} onClick={() => { setIsSearchOpen(!isSearchOpen); setIsMobileMenuOpen(false) }}>
                    <Search className="h-5 w-5" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-gray-600" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                    <Menu className="h-5 w-5" />
                  </Button>
                </div>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Mobile Search */}
      {isSearchOpen && (
        <div className="lg:hidden border-t border-gray-200 dark:border-gray-700 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl px-4 py-3 absolute w-full left-0 shadow-xl z-40 animate-in slide-in-from-top-2 duration-200">
          <form onSubmit={handleHeaderSearch} className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input autoFocus type="text" value={headerSearch} onChange={(e) => setHeaderSearch(e.target.value)} placeholder="Search..." className="w-full pl-10 pr-16 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500/30 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-none" />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-600 font-bold text-sm">Go</button>
          </form>
        </div>
      )}

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 dark:border-gray-700 bg-white/98 dark:bg-gray-900/98 backdrop-blur-xl px-4 py-5 space-y-2 shadow-2xl absolute w-full left-0 h-[calc(100vh-64px)] overflow-y-auto animate-in slide-in-from-top-4 duration-300 z-40">
          {user ? (
            <div className="space-y-2 flex flex-col">
              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl mb-2 border border-blue-100 dark:border-blue-800">
                <div className="h-10 w-10 rounded-xl overflow-hidden ring-2 ring-blue-500/30">
                  {(user as any)?.avatar_url ? (
                    <Image src={(user as any).avatar_url} alt={user.name} width={40} height={40} className="w-full h-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                      <span className="text-white font-black">{user?.name?.charAt(0)?.toUpperCase()}</span>
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-bold text-gray-900 dark:text-white text-sm">{user.name}</p>
                  <Badge variant="secondary" className="text-[10px]">{user.role}</Badge>
                </div>
              </div>
              <Link href="/create-request" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="w-full justify-start bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl"><Lightbulb className="h-4 w-4 mr-2" />Create Idea</Button>
              </Link>
              {(user?.role === 'businessOwner' || user?.role === 'manager') && (
                <Link href="/vendordashboard" onClick={() => setIsMobileMenuOpen(false)}><Button variant="ghost" className="w-full justify-start rounded-xl">Dashboard</Button></Link>
              )}
              {user.role === 'admin' && (
                <Link href="/admindashboard" onClick={() => setIsMobileMenuOpen(false)}><Button variant="ghost" className="w-full justify-start rounded-xl">Admin Panel</Button></Link>
              )}
              <Link href="/userBooking" onClick={() => setIsMobileMenuOpen(false)}><Button variant="ghost" className="w-full justify-start rounded-xl"><Calendar className="h-4 w-4 mr-2" />Bookings</Button></Link>
              <Link href="/userWishlist" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start rounded-xl"><Heart className="h-4 w-4 mr-2" />Wishlist{wishlistIds.size > 0 && <Badge className="ml-auto bg-red-500 text-white">{wishlistIds.size}</Badge>}</Button>
              </Link>
              <Button variant="ghost" className="w-full justify-start rounded-xl" onClick={() => { setShowChatModal(true); setIsMobileMenuOpen(false) }}>
                <MessageCircle className="h-4 w-4 mr-2" />Messages{unreadCount > 0 && <Badge className="ml-auto bg-blue-600 text-white animate-pulse">{unreadCount}</Badge>}
              </Button>
              <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Dark Mode</span>
                <div className="flex items-center gap-2">
                  <Sun className="h-4 w-4 text-amber-500" />
                  {mounted && <Switch checked={theme === 'dark'} onCheckedChange={() => setTheme(theme === "dark" ? "light" : "dark")} />}
                  <Moon className="h-4 w-4 text-blue-400" />
                </div>
              </div>
              <Button variant="outline" className="w-full mt-1 rounded-xl border-red-200 text-red-600 hover:bg-red-50" onClick={handleLogout}>Sign Out</Button>
            </div>
          ) : (
            <div className="space-y-2 flex flex-col">
              <Link href="/become-vendor" onClick={() => setIsMobileMenuOpen(false)}><Button variant="ghost" className="w-full justify-start rounded-xl">Become a Vendor</Button></Link>
              <Link href={`/sign-in?redirect=${pathname}`} onClick={() => setIsMobileMenuOpen(false)}><Button className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600">Sign In</Button></Link>
            </div>
          )}
        </div>
      )}

      {user && <ChatModal open={showChatModal} onOpenChange={setShowChatModal} />}
    </header>
  )
}
