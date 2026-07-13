// app/signup/page.tsx
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";

export default function SignUpPage() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const searchParams = useSearchParams();
  const role = searchParams.get("role") || "user";
  const redirect = searchParams.get("redirect") || "/";
  const [error, setError] = useState<string | null>(null);

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoadingEmail(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password, role }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Sign up failed");
      }
      router.push(redirect);
    } catch (err: any) {
      setError(err.message || "Sign up failed");
    } finally {
      setLoadingEmail(false);
    }
  };


  const handleGoogle = () => {
    setError(null);
    setLoadingGoogle(true);
    const params = new URLSearchParams();
    if (role) params.append("role", role);
    if (redirect) params.append("redirect", redirect);
    window.location.href = `${API_URL}/auth/google?${params.toString()}`;
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
      {/* Left: image */}
      <motion.div
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="hidden md:flex md:w-1/2 relative"
      >
        <div
          className="w-full h-full bg-cover bg-center"
          style={{ backgroundImage: "url('/images/tourism-bg.jpg')" }}
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 flex flex-col justify-between px-10 lg:px-16 py-8 text-white">
          <div>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              Join the TourismHub community
            </h2>
            <p className="text-lg max-w-md text-gray-100">
              Create your free account to book tours or promote your travel
              business in minutes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="inline-flex items-center gap-2 self-start rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-4 w-4" /> Light mode
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" /> Dark mode
              </>
            )}
          </button>
        </div>
      </motion.div>

      {/* Right: sign up card */}
      <motion.div
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="flex w-full md:w-1/2 items-center justify-center p-6 sm:p-10"
      >
        <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-md dark:shadow-none border border-gray-200 dark:border-gray-800 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {role === "businessOwner" ? "Create business account" : "Create your account"}
              </h1>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Sign up with email and password or continue with Google.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="inline-flex items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-yellow-400" />
              ) : (
                <Moon className="h-4 w-4 text-gray-600" />
              )}
            </button>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/40 border border-red-200 dark:border-red-700 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <form onSubmit={handleEmailSignUp} className="space-y-4">
            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="email"
              autoComplete="email"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loadingEmail}
              className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-60"
            >
              {loadingEmail ? "Creating account..." : "Sign up"}
            </button>
          </form>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loadingGoogle}
            className="flex items-center justify-center gap-2 w-full py-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60"
          >
            <FcGoogle size={22} />
            {loadingGoogle ? "Redirecting to Google..." : "Sign up with Google"}
          </button>

          <div className="border-t border-gray-200 dark:border-gray-800 pt-4 text-center text-sm text-gray-600 dark:text-gray-400">
            Already have an account?{" "}
            <a
              href={`/sign-in?role=${role}&redirect=${encodeURIComponent(redirect)}`}
              className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Sign in
            </a>

          </div>
        </div>
      </motion.div>
    </div>
  );
}
