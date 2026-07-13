import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
// import { Header } from "@/components/layout/Header";
// import Footer from "@/components/layout/Footer";
import { AuthProvider } from "@/contexts/AuthContext";
import { SocketProvider } from "@/contexts/SocketContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { ThemeProvider } from "next-themes";
import React, { useEffect } from "react";
import { Toaster } from 'sonner';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { GlobalChat } from "@/components/chat/GlobalChat";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (

    <html lang="en" suppressHydrationWarning={true}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            classNames: {
              toast: "group shadow-lg border-0 bg-card text-card-foreground",
              description: "group-[.toast]:text-muted-foreground",
              actionButton: "text-primary hover:bg-primary/10",
              cancelButton: "text-muted-foreground hover:bg-muted"
            }
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <SocketProvider>
              <WishlistProvider>
                {children}
                <GlobalChat />
              </WishlistProvider>
            </SocketProvider>
          </AuthProvider>
        </ThemeProvider>

      </body>
    </html>
  );
}
