import React from 'react'
import { MapPin, Mail, Phone, Facebook, Twitter, Instagram, Youtube, Send, ArrowRight } from 'lucide-react'
import Link from 'next/link'

const EXPLORE_LINKS = [
  { label: 'Hotels & Stays', href: '/explore?category=hotel' },
  { label: 'Restaurants', href: '/explore?category=restaurant' },
  { label: 'Activities & Tours', href: '/explore?category=activity' },
  { label: 'Vehicle Rentals', href: '/explore?category=vehicle' },
  { label: 'Tour Packages', href: '/explore?category=tour' },
  { label: 'Explore Ideas', href: '/explore-requests' },
]

const COMPANY_LINKS = [
  { label: 'About Us', href: '#' },
  { label: 'Become a Vendor', href: '/become-vendor' },
  { label: 'Help Center', href: '#' },
  { label: 'Contact Us', href: '#' },
  { label: 'Privacy Policy', href: '#' },
  { label: 'Terms of Service', href: '#' },
]

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-white">
      {/* Top CTA Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-black text-white mb-1">Ready to grow your tourism business?</h3>
              <p className="text-blue-100 font-medium">Join thousands of vendors already on TourismHub</p>
            </div>
            <Link
              href="/become-vendor"
              className="inline-flex items-center gap-2 bg-white text-blue-700 font-black px-7 py-3.5 rounded-2xl hover:bg-blue-50 transition-all hover:scale-105 active:scale-95 shadow-xl whitespace-nowrap"
            >
              Become a Vendor
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="space-y-5 lg:col-span-1">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <MapPin className="h-5 w-5 text-white" />
              </div>
              <span className="text-2xl font-black text-white">TourismHub</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Your trusted platform for discovering amazing destinations, booking unique experiences, and connecting with the best local vendors.
            </p>
            <div className="flex gap-3">
              {[
                { icon: Facebook, href: '#', color: 'hover:bg-blue-600' },
                { icon: Twitter, href: '#', color: 'hover:bg-sky-500' },
                { icon: Instagram, href: '#', color: 'hover:bg-pink-600' },
                { icon: Youtube, href: '#', color: 'hover:bg-red-600' },
              ].map(({ icon: Icon, href, color }) => (
                <a
                  key={color}
                  href={href}
                  className={`h-9 w-9 bg-gray-800 rounded-xl flex items-center justify-center ${color} transition-all hover:scale-110`}
                >
                  <Icon className="h-4 w-4 text-gray-300" />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div className="space-y-4">
            <h4 className="text-sm font-black uppercase tracking-widest text-gray-400">Explore</h4>
            <ul className="space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white text-sm font-medium transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-4">
            <h4 className="text-sm font-black uppercase tracking-widest text-gray-400">Company</h4>
            <ul className="space-y-2.5">
              {COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white text-sm font-medium transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter + Contact */}
          <div className="space-y-5">
            <h4 className="text-sm font-black uppercase tracking-widest text-gray-400">Stay Updated</h4>
            <p className="text-gray-400 text-sm">Get the latest deals and travel inspiration in your inbox.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Your email..."
                className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
              <button className="h-10 w-10 bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center justify-center transition-colors shrink-0">
                <Send className="h-4 w-4 text-white" />
              </button>
            </div>
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center gap-3 text-sm text-gray-400">
                <Mail className="h-4 w-4 text-blue-400 shrink-0" />
                <span>support@tourismhub.com</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-400">
                <Phone className="h-4 w-4 text-blue-400 shrink-0" />
                <span>+94 11 234 5678</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © 2025 TourismHub. All rights reserved. Made with ❤️ in Sri Lanka.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">Privacy</a>
            <a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">Terms</a>
            <a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
