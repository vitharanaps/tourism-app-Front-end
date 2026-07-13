"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import type { UserRole } from "../types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Domain user type for frontend
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  verified: boolean;
  createdAt: Date;
}

// Raw backend user shape from /auth/me
type BackendUser = {
  id: number;
  google_id?: string;
  name: string;
  email: string;
  avatar_url?: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  loginWithGoogle: () => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  // optional placeholders if you later add email/password
  login?: (email: string, password: string) => Promise<void>;
  signup?: (
    email: string,
    password: string,
    name: string,
    role: UserRole
  ) => Promise<void>;
  upgradeToVendor: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        credentials: "include",
      });
      if (!res.ok) {
        setUser(null);
      } else {
        const data = await res.json();
        const backendUser: BackendUser | null = data.user;

        if (backendUser) {
          // Normalize role for frontend
          let normalizedRole = backendUser.role as UserRole;
          if ((backendUser.role as string).toLowerCase() === 'businessowner') {
            normalizedRole = 'businessOwner';
          }

          const mapped: User = {
            id: String(backendUser.id),
            email: backendUser.email,
            name: backendUser.name,
            role: normalizedRole,
            avatar: backendUser.avatar_url,
            phone: backendUser.phone || "",
            address: backendUser.address || "",
            city: backendUser.city || "",
            country: backendUser.country || "",
            verified: true,
            createdAt: new Date(backendUser.created_at),
          };
          setUser(mapped);
        } else {
          setUser(null);
        }
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Load current user from backend session
  useEffect(() => {
    fetchUser();
  }, []);

  const loginWithGoogle = () => {
    window.location.href = `${API_URL}/auth/google`;
  };

  const logout = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
    } catch (e) {
      console.error(e);
    }
  };

  const upgradeToVendor = async () => {
    try {
      const res = await fetch(`${API_URL}/api/user/upgrade-to-vendor`, {
        method: "POST",
        credentials: "include",
      });
      if (res.ok) {
        await fetchUser();
      } else {
        const data = await res.json();
        throw new Error(data.message || "Failed to upgrade");
      }
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginWithGoogle,
        logout,
        refreshUser: fetchUser, // Exposed
        upgradeToVendor,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};
