"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
    BarChart3,
    Globe2,
    ShieldCheck,
    Zap,
    ArrowRight,
    CheckCircle2,
    Store,
    Users,
    Trophy,
    Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";

const features = [
    {
        icon: <Globe2 className="h-6 w-6 text-blue-500" />,
        title: "Global Visibility",
        description: "Reach thousands of travelers from all over the world searching for authentic Sri Lankan experiences."
    },
    {
        icon: <BarChart3 className="h-6 w-6 text-emerald-500" />,
        title: "Advanced Analytics",
        description: "Track your earnings, view booking trends, and optimize your listings with our powerful vendor dashboard."
    },
    {
        icon: <ShieldCheck className="h-6 w-6 text-orange-500" />,
        title: "Secure Payments",
        description: "Enjoy automated payouts and secure transaction handling, so you can focus on providing great service."
    },
    {
        icon: <Zap className="h-6 w-6 text-purple-500" />,
        title: "Instant Setup",
        description: "Create your business profile and start listing your services in minutes with our intuitive onboarding."
    }
];

const stats = [
    { label: "Active Vendors", value: "500+", icon: <Store className="h-5 w-5" /> },
    { label: "Happy Travelers", value: "50k+", icon: <Users className="h-5 w-5" /> },
    { label: "Awards Won", value: "12", icon: <Trophy className="h-5 w-5" /> }
];

export default function BecomeVendorPage() {
    const { user, upgradeToVendor } = useAuth();
    const router = useRouter();
    const [upgrading, setUpgrading] = useState(false);

    const handleUpgrade = async () => {
        if (!user) {
            router.push("/sign-up?role=businessOwner&redirect=/become-vendor");
            return;
        }

        if (user.role === "businessOwner" || user.role === "admin") {
            router.push("/vendordashboard");
            return;
        }

        try {
            setUpgrading(true);
            await upgradeToVendor();
            toast.success("Welcome aboard! You are now a business owner.");
            router.push("/vendordashboard");
        } catch (error) {
            toast.error("Failed to upgrade account. Please try again.");
        } finally {
            setUpgrading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 font-outfit">
            {/* Hero Section */}
            <section className="relative py-20 lg:py-32 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-900/10 dark:to-transparent -z-10" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Badge className="mb-6 px-4 py-1.5 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-none text-sm font-semibold rounded-full">
                            Partner with TourismHub
                        </Badge>
                        <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white mb-6 tracking-tight">
                            Grow Your Travel Business <br />
                            <span className="text-blue-600">Exponentially</span>
                        </h1>
                        <p className="max-w-2xl mx-auto text-lg text-gray-600 dark:text-gray-400 mb-10 leading-relaxed">
                            Join the leading tourism platform in Sri Lanka. From boutique hotels to local guides,
                            we provide the tools you need to reach more customers and manage your operations seamlessly.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Button
                                size="lg"
                                className="h-14 px-8 rounded-2xl bg-blue-600 hover:bg-blue-700 text-lg font-bold shadow-xl shadow-blue-500/20 group"
                                onClick={handleUpgrade}
                                disabled={upgrading}
                            >
                                {upgrading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Processing...
                                    </>
                                ) : user ? (
                                    <>
                                        Upgrade to Business Account <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                ) : (
                                    <>
                                        Get Started for Free <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </Button>
                            {!user && (
                                <Link href="/sign-in?role=businessOwner&redirect=/become-vendor">
                                    <Button variant="outline" size="lg" className="h-14 px-8 rounded-2xl border-gray-200 dark:border-gray-800 font-bold">
                                        Sign In as Vendor
                                    </Button>
                                </Link>
                            )}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-12 bg-white dark:bg-gray-900 border-y border-gray-100 dark:border-gray-800">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {stats.map((stat, i) => (
                            <div key={i} className="flex items-center justify-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
                                    {stat.icon}
                                </div>
                                <div className="text-left">
                                    <p className="text-2xl font-black text-gray-900 dark:text-white leading-none mb-1">{stat.value}</p>
                                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{stat.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold mb-4">Everything You Need to Succeed</h2>
                    <p className="text-gray-500">Powerful features designed specifically for the tourism industry.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <Card className="h-full border-none shadow-sm hover:shadow-xl transition-all duration-300 rounded-[2.5rem] p-4 bg-white dark:bg-gray-900 group">
                                <CardContent className="pt-6">
                                    <div className="h-14 w-14 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-500">
                                        {feature.icon}
                                    </div>
                                    <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                                        {feature.description}
                                    </p>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* How it Works */}
            <section className="py-24 bg-gray-900 dark:bg-black text-white overflow-hidden relative">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 blur-[100px] rounded-full" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col lg:flex-row items-center gap-16">
                        <div className="lg:w-1/2">
                            <h2 className="text-4xl font-black mb-8">Three Steps to<br /><span className="text-blue-500">Start Earning</span></h2>
                            <div className="space-y-8">
                                {[
                                    { step: "01", title: "Create Your Account", desc: "Sign up and tell us about your tourism business." },
                                    { step: "02", title: "List Your Services", desc: "Add hotels, vehicles, or tours with photos and pricing." },
                                    { step: "03", title: "Receive Bookings", desc: "Start getting bookings and manage them from your dashboard." }
                                ].map((item, i) => (
                                    <div key={i} className="flex gap-6">
                                        <span className="text-4xl font-black text-blue-500/30 font-mono tracking-tighter">{item.step}</span>
                                        <div>
                                            <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                                            <p className="text-gray-400 text-sm">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="lg:w-1/2 relative">
                            <div className="aspect-square rounded-[3rem] bg-gradient-to-tr from-blue-600 to-indigo-600 p-8 shadow-2xl overflow-hidden group">
                                <img
                                    src="/images/dashboard-mockup.jpg"
                                    alt="Dashboard Preview"
                                    className="w-full h-full object-cover rounded-2xl group-hover:scale-110 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-black/20" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 max-w-7xl mx-auto px-4">
                <div className="bg-blue-600 rounded-[3rem] p-12 lg:p-20 text-center text-white relative overflow-hidden shadow-2xl shadow-blue-500/20">
                    <div className="absolute inset-0 bg-[url('/images/pattern.png')] opacity-10" />
                    <h2 className="text-3xl md:text-5xl font-black mb-6 relative z-10">Ready to take your business <br />to the next level?</h2>
                    <p className="text-blue-100 text-lg mb-10 max-w-xl mx-auto relative z-10">
                        Join hundreds of successful vendors already growing with TourismHub.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
                        <Button
                            size="lg"
                            className="h-14 px-10 rounded-2xl bg-white text-blue-600 hover:bg-white/90 font-bold text-lg shadow-xl"
                            onClick={handleUpgrade}
                            disabled={upgrading}
                        >
                            Start Selling Now
                        </Button>
                        <Button variant="link" className="text-white font-bold h-14">
                            Schedule a Demo
                        </Button>
                    </div>
                </div>
            </section>

            {/* Footer Minimal */}
            <footer className="py-12 border-t border-gray-100 dark:border-gray-800 text-center">
                <p className="text-sm text-gray-500 uppercase tracking-widest font-bold">TourismHub Vendor Partnerships</p>
            </footer>
        </div>
    );
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
            {children}
        </span>
    );
}
