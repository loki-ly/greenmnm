// Login page: authenticates via email/password and establishes a session
// Notes:
// - Uses `credentials: 'include'` so the backend can set an HTTP-only cookie.
//   Client-side code must never attempt to read that cookie or treat it as
//   a bearer token.
// - This form performs minimal client-side validation for user experience.
//   All security/validation is enforced server-side.
import { useState } from 'react';
import { useRouter } from 'next/router';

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
                // Redirect to products after successful login
                router.push('/products');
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
        <main style={{ maxWidth: '480px', margin: '2rem auto' }}>
            <div className="max-w-md mx-auto bg-white rounded shadow-sm p-6">
                <h1 className="text-2xl font-bold mb-4">Sign in</h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                            autoComplete="email"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                    <div>
                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white py-2 rounded"
                            disabled={loading}
                        >
                            {loading ? 'Signing in…' : 'Login'}
                        </button>
                    </div>
                    {error && <p className="text-red-600">{error}</p>}
                </form>
            </div>
        </main>
    );
}
