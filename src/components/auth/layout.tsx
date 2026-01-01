"use client";
import { ReactNode } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="h-screen w-screen flex">
      {/* Left Side */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="hidden md:flex w-1/2 relative"
      >
        <Image
          src="/images/tourism-bg.jpg"
          alt="Tourism"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex flex-col justify-center items-center p-10 text-white">
          <motion.h1
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl font-bold text-center"
          >
            Journeo
          </motion.h1>
          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-6 text-center text-lg max-w-md"
          >
            A multi-vendor tourism marketplace. Travelers find hotels, vehicles, tours, and experiences. Businesses showcase their services in one place.
          </motion.p>
        </div>
      </motion.div>

      {/* Right Side */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="flex w-full md:w-1/2 justify-center items-center bg-white p-8"
      >
        <div className="max-w-md w-full">{children}</div>
      </motion.div>
    </div>
  );
}
