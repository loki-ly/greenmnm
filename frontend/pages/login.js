// Login page: authenticates via email/password and establishes a session
// Notes:
// - Uses `credentials: 'include'` so the backend can set an HTTP-only cookie.
//   Client-side code must never attempt to read that cookie or treat it as
//   a bearer token.
// - This form performs minimal client-side validation for user experience.
//   All security/validation is enforced server-side.
import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function Login() {
    const [email, setEmail] = useState('demo@example.com');
    const [password, setPassword] = useState('demo123');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const router = useRouter();

    // Submit credentials to backend; backend will set an HTTP-only cookie on success
    async function handleSubmit(e) {
        e.preventDefault();
        setError(null);
        // Normalize email for UX; backend also normalizes/validates.
        const normalizedEmail = String(email || '')
            .trim()
            .toLowerCase();
        if (!normalizedEmail) return setError('Email is required');
        if (!password || password.length < 6)
            return setError('Password must be at least 6 characters');
        setLoading(true);
        try {
            const res = await fetch('http://localhost:3000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // Ensure cookies are sent/received for server-managed sessions
                credentials: 'include',
                body: JSON.stringify({ email: normalizedEmail, password }),
            });
            if (res.ok) {
                // Redirect to products after successful login with full page reload
                // This ensures all components refresh and pick up the new session
                window.location.href = '/products';
            } else {
                const data = await res.json();
                setError(data && data.error ? data.error : 'Login failed');
            }
        } catch (err) {
            setError(err.message || 'Network error');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <div className="max-w-md w-full bg-white rounded-xl shadow-sm p-8 md:p-12">
                <div className="mb-10 text-center">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-3">
                        Welcome Back
                    </h1>
                    <p className="text-gray-600 text-base md:text-lg">
                        Sign in to your Green Mart account
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Credentials Section */}
                    <fieldset className="space-y-6">
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-gray-900 mb-2"
                            >
                                Email Address
                            </label>
                            <input
                                id="email"
                                type="email"
                                placeholder="jane.doe@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                                className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-gray-900 mb-2"
                            >
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                autoComplete="current-password"
                                className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                            />
                        </div>
                    </fieldset>

                    {/* Submit Button */}
                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center py-4 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600"
                        >
                            {loading ? 'Signing in…' : 'Sign In'}
                        </button>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-800">{error}</p>
                        </div>
                    )}
                </form>

                {/* Footer Links */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                    <p className="text-center text-sm text-gray-600">
                        Don&apos;t have an account?{' '}
                        <Link
                            href="/register"
                            className="font-medium text-green-600 hover:text-green-700 transition-colors"
                        >
                            Create one
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
