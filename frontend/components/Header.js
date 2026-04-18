/**
 * Header component
 * - Shows navigation and current authenticated user (if any)
 * - Fetches `/api/auth/me` on mount and displays Login/Register or user+Logout
 * - Modern Material Design 3 header with fixed positioning
 */
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function Header() {
    const [user, setUser] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const router = useRouter();

    useEffect(() => {
        let mounted = true;

        async function fetchMe() {
            try {
                const res = await fetch('http://localhost:3000/api/auth/me', {
                    credentials: 'include',
                });
                if (!mounted) return;
                if (res.ok) {
                    const data = await res.json();
                    setUser(data.user || data);
                } else {
                    setUser(null);
                }
            } catch (err) {
                setUser(null);
            }
        }

        fetchMe();

        return () => {
            mounted = false;
        };
    }, []);

    async function handleLogout() {
        try {
            await fetch('http://localhost:3000/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });
            setUser(null);
            setIsDropdownOpen(false);
            window.location.href = '/login';
        } catch (err) {
            console.error(err);
        }
    }

    return (
        <>
            {/* Fixed header with pt-20 for content below */}
            <header className="fixed top-0 w-full z-50 bg-white/80  backdrop-blur-lg border-b border-slate-100 dark:border-slate-800 shadow-sm transition-all duration-300">
                <div className="flex justify-between items-center px-6 py-3 max-w-screen-2xl mx-auto">
                    {/* Logo and Navigation */}
                    <div className="flex items-center gap-8">
                        <Link
                            href="/"
                            className="text-2xl font-black tracking-tighter text-teal-600 dark:text-teal-400 hover:text-teal-700 transition-colors"
                        >
                            Green Mart
                        </Link>
                        <nav className="hidden md:flex items-center gap-6 font-inter tracking-tight text-sm font-medium">
                            <Link
                                href="/products"
                                className={`pb-1 transition-colors ${
                                    router.pathname === '/products'
                                        ? 'text-teal-600 dark:text-teal-300 border-b-2 border-teal-500'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-teal-600 hover:bg-slate-50 dark:hover:bg-slate-800 px-2 py-1 rounded'
                                }`}
                            >
                                Products
                            </Link>
                            <a
                                href="#"
                                className="text-slate-600 dark:text-slate-400 hover:text-teal-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors px-2 py-1 rounded"
                            >
                                Orders
                            </a>
                            <a
                                href="#"
                                className="text-slate-600 dark:text-slate-400 hover:text-teal-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors px-2 py-1 rounded"
                            >
                                Sell
                            </a>
                            <a
                                href="#"
                                className="text-slate-600 dark:text-slate-400 hover:text-teal-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors px-2 py-1 rounded"
                            >
                                Help
                            </a>
                        </nav>
                    </div>

                    {/* Search Bar */}
                    <div className="flex-1 max-w-md mx-8 hidden md:block">
                        <div className="relative group">
                            <input
                                className="w-full bg-slate-100 dark:bg-grey-800 border-0 rounded-full py-2 pl-10 pr-4 text-sm text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white dark:focus:bg-slate-700 transition-all"
                                placeholder="Search curated goods..."
                                type="text"
                            />
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-800 dark:text-slate-500 group-focus-within:text-teal-500">
                                🔍
                            </span>
                        </div>
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-2 md:gap-4">
                        {/* Shopping Cart */}
                        <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-600 dark:text-slate-400 hover:text-teal-600">
                            🛒
                        </button>

                        {/* Notifications */}
                        <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-600 dark:text-slate-400 hover:text-teal-600">
                            🔔
                        </button>

                        {/* User Account */}
                        <div className="relative">
                            <button
                                onClick={() =>
                                    setIsDropdownOpen(!isDropdownOpen)
                                }
                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-600 dark:text-slate-400 hover:text-teal-600"
                            >
                                👤
                            </button>

                            {/* Dropdown Menu */}
                            {isDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-100 dark:border-slate-700 py-2">
                                    {user ? (
                                        <>
                                            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                                                <p className="text-sm font-medium text-slate-900 dark:text-white">
                                                    {user.name || user.email}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {user.email}
                                                </p>
                                            </div>
                                            <Link
                                                href="/complete-profile"
                                                className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                            >
                                                Complete Profile
                                            </Link>
                                            <button
                                                onClick={handleLogout}
                                                className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                            >
                                                Logout
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <Link
                                                href="/login"
                                                className="block px-4 py-2 text-sm text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
                                            >
                                                Sign In
                                            </Link>
                                            <Link
                                                href="/register"
                                                className="block px-4 py-2 text-sm text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
                                            >
                                                Create Account
                                            </Link>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Spacer to push content below fixed header */}
            <div className="h-16" />
        </>
    );
}
