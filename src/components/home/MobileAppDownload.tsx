"use client";

import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Smartphone, Download, Apple, Play } from "lucide-react";

export default function MobileAppDownload() {
  return (
    <section className="py-16 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="border-2 border-primary/20 shadow-xl overflow-hidden">
          <CardContent className="p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* Left Side - Content */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-primary/10 rounded-xl">
                    <Smartphone className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                      Download Our App
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Available on iOS and Android
                    </p>
                  </div>
                </div>

                <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                  It's easy to handle your tours. Download our mobile app for a
                  seamless booking experience on the go.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    size="lg"
                    className="bg-black hover:bg-gray-800 text-white flex items-center justify-center gap-2 h-14"
                    onClick={() => {
                      // Add your iOS App Store link here
                      window.open(
                        "https://apps.apple.com/app/your-app",
                        "_blank"
                      );
                    }}
                  >
                    <Apple className="h-6 w-6" />
                    <div className="text-left">
                      <p className="text-xs">Download on the</p>
                      <p className="text-sm font-bold">App Store</p>
                    </div>
                  </Button>

                  <Button
                    size="lg"
                    className="bg-[#00D9FF] hover:bg-[#00C4E6] text-white flex items-center justify-center gap-2 h-14"
                    onClick={() => {
                      // Add your Google Play Store link here
                      window.open(
                        "https://play.google.com/store/apps/details?id=your.app",
                        "_blank"
                      );
                    }}
                  >
                    <Play className="h-6 w-6" />
                    <div className="text-left">
                      <p className="text-xs">Get it on</p>
                      <p className="text-sm font-bold">Google Play</p>
                    </div>
                  </Button>
                </div>

                <div className="flex items-center gap-4 pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <Download className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Easy Booking
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Mobile Friendly
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Side - Visual */}
              <div className="relative hidden md:block">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-3xl blur-3xl"></div>
                  <div className="relative bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-3xl p-8 border-2 border-primary/20">
                    <div className="flex items-center justify-center gap-4">
                      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl">
                        <Apple className="h-16 w-16 text-gray-900 dark:text-white" />
                      </div>
                      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl">
                        <Play className="h-16 w-16 text-[#00D9FF]" />
                      </div>
                    </div>
                    <p className="text-center mt-6 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Manage your tours easily from anywhere
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
