"use client";
import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';

interface WishlistContextType {
    wishlist: any[];
    wishlistIds: Set<string | number>;
    toggleWishlist: (listingId: string | number) => Promise<void>;
    loading: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [wishlist, setWishlist] = useState<any[]>([]);
    const [wishlistIds, setWishlistIds] = useState<Set<string | number>>(new Set());
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            fetchWishlist();
        } else {
            setWishlist([]);
            setWishlistIds(new Set());
        }
    }, [user]);

    const fetchWishlist = async () => {
        setLoading(true);
        try {
            const data = await api.getWishlist();
            setWishlist(data);
            setWishlistIds(new Set(data.map((item: any) => item.id)));
        } catch (err) {
            console.error("Failed to load wishlist");
        } finally {
            setLoading(false);
        }
    };

    const toggleWishlist = async (listingId: string | number) => {
        if (!user) {
            toast.error("Please login to use wishlist");
            return;
        }

        const id = Number(listingId); // Ensure number/string consistency
        // Optimistic update
        const exists = wishlistIds.has(id);
        const action = exists ? 'remove' : 'add';

        // Update state immediately
        setWishlistIds(prev => {
            const next = new Set(prev);
            if (exists) next.delete(id);
            else next.add(id);
            return next;
        });

        try {
            await api.toggleWishlist(String(listingId), action);
            toast.success(exists ? "Removed from wishlist" : "Added to wishlist");
            // Optionally refetch full wishlist if needed for details
            if (!exists) fetchWishlist(); // Only refetch on add to get details? Or just trust IDs.
            // Actually, keep it simple.
        } catch (err) {
            // Revert on error
            setWishlistIds(prev => {
                const next = new Set(prev);
                if (exists) next.add(id);
                else next.delete(id);
                return next;
            });
            toast.error("Failed to update wishlist");
        }
    };

    return (
        <WishlistContext.Provider value={{ wishlist, wishlistIds, toggleWishlist, loading }}>
            {children}
        </WishlistContext.Provider>
    );
};

export const useWishlist = () => {
    const context = useContext(WishlistContext);
    if (context === undefined) {
        throw new Error('useWishlist must be used within a WishlistProvider');
    }
    return context;
};
