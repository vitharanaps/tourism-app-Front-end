"use client";

import React from "react";
import { Header } from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { GlobalChat } from "@/components/chat/GlobalChat";

export default function PlatformLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <Header />
            {children}
            <Footer />
        </>
    );
}
