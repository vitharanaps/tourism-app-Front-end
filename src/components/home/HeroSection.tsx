"use client"
import React from "react";
import { Button } from "../ui/button";
import { Search, MapPin, Users, Compass, TrendingUp, ShieldCheck, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import { motion } from "framer-motion";

const STATS = [
  { icon: Compass, value: "500+", label: "Experiences" },
  { icon: Users, value: "10K+", label: "Happy Travelers" },
  { icon: Star, value: "4.8★", label: "Avg Rating" },
  { icon: ShieldCheck, value: "100%", label: "Verified Vendors" },
];

const CATEGORY_PILLS = [
  { label: "🏨 Hotels", slug: "hotel" },
  { label: "🍽️ Restaurants", slug: "restaurant" },
  { label: "🎯 Activities", slug: "activity" },
  { label: "🚗 Vehicles", slug: "vehicle" },
  { label: "🗺️ Tours", slug: "tour" },
];

export default function HeroSection() {
  const router = useRouter();
  const [categories, setCategories] = React.useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState("");
  const [destination, setDestination] = React.useState("");

  React.useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await api.getCategories({ mainOnly: "true" });
        setCategories(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (destination) params.set("city", destination);
    if (selectedCategory) params.set("category", selectedCategory);
    router.push(`/explore?${params.toString()}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/imgs/tourism-bg-sign-up.jpg')",
            animation: "heroZoom 20s ease-in-out infinite alternate",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/85 via-blue-800/75 to-indigo-900/85" />
        {/* Floating bubbles */}
        <div className="absolute top-1/4 left-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <style jsx>{`
        @keyframes heroZoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.08); }
        }
      `}</style>

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center mb-6"
        >
          <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md text-white text-sm font-semibold px-5 py-2 rounded-full border border-white/20 shadow-lg">
            <TrendingUp className="h-4 w-4 text-yellow-300" />
            Sri Lanka's #1 Tourism Platform
          </span>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-center mb-10"
        >
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight text-white drop-shadow-lg mb-5">
            Discover Your
            <span className="block bg-gradient-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent">
              Next Adventure
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-white/80 max-w-2xl mx-auto font-medium leading-relaxed">
            Book hotels, tours, restaurants and activities with trusted local vendors — all in one place.
          </p>
        </motion.div>

        {/* Search Box */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-3xl p-4 md:p-6 shadow-2xl max-w-4xl mx-auto border border-white/30"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            {/* Destination */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-blue-500" />
                Where to?
              </label>
              <input
                type="text"
                placeholder="City or destination..."
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full px-4 py-3.5 border-2 border-gray-100 dark:border-gray-700 dark:bg-gray-800 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white font-medium transition-all outline-none text-base"
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <Users className="h-3 w-3 text-blue-500" />
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3.5 border-2 border-gray-100 dark:border-gray-700 dark:bg-gray-800 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white font-medium transition-all outline-none text-base"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Search Button */}
            <Button
              onClick={handleSearch}
              className="w-full h-14 text-base font-black bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Search className="h-5 w-5 mr-2" />
              Search Experiences
            </Button>
          </div>
        </motion.div>

        {/* Category Quick Pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="flex flex-wrap justify-center gap-3 mt-8"
        >
          {CATEGORY_PILLS.map((pill) => (
            <button
              key={pill.slug}
              onClick={() => {
                const params = new URLSearchParams();
                params.set("category", pill.slug);
                router.push(`/explore?${params.toString()}`);
              }}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-sm font-semibold rounded-2xl border border-white/20 hover:border-white/40 transition-all hover:scale-105 active:scale-95 shadow-lg"
            >
              {pill.label}
            </button>
          ))}
        </motion.div>

        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-14 max-w-3xl mx-auto"
        >
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1.5 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15"
            >
              <stat.icon className="h-5 w-5 text-yellow-300" />
              <span className="text-2xl font-black text-white">{stat.value}</span>
              <span className="text-xs text-white/70 font-semibold">{stat.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
