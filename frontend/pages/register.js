// Register page for creating new users with Material Design 3 UI
// Notes for contributors:
// - This form collects `profile` and `addresses` and sends them to the
//   backend as part of a post-registration flow. The server sanitizes input
//   and will ignore any client-provided admin-only flags (e.g. `kycVerified`,
//   `status`, `isMobileVerified`). Do not add inputs that attempt to set those.
// - Use `credentials: 'include'` so the backend can set a secure cookie.
// - For media uploads or avatar uploads, the client should call the
//   presign endpoint (`POST /api/uploads/presign`) and upload directly to S3;
//   the server will store file metadata only.
import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function Register() {
    // Controlled inputs with sane defaults for easier local testing
    const [firstName, setFirstName] = useState('Demo');
    const [lastName, setLastName] = useState('User');
    const [email, setEmail] = useState('demo@example.com');
    const [password, setPassword] = useState('demo123');
    // Role selection: consumer, investor, designer
    const [role, setRole] = useState('consumer');
    const [phone, setPhone] = useState('');
    const [dob, setDob] = useState('');
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [addrState, setAddrState] = useState('');
    const [zip, setZip] = useState('');
    const [country, setCountry] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    // Submit handler posts JSON to the backend and follows redirect on success
    async function handleSubmit(e) {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const nameTrim =
            `${String(firstName || '').trim()} ${String(lastName || '').trim()}`.trim();
        const normalizedEmail = String(email || '')
            .trim()
            .toLowerCase();

        if (!String(firstName || '').trim()) {
            setError('First name is required');
            setLoading(false);
            return;
        }
        if (!String(lastName || '').trim()) {
            setError('Last name is required');
            setLoading(false);
            return;
        }
        if (!normalizedEmail) {
            setError('Email is required');
            setLoading(false);
            return;
        }
        if (!password || password.length < 8) {
            setError('Password must be at least 8 characters');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('http://localhost:3000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // Include cookies so the backend can set a cookie-based session
                credentials: 'include',
                body: JSON.stringify({
                    // Keep payload shape aligned with backend `sanitizeUserInput`
                    name: nameTrim,
                    email: normalizedEmail,
                    password,
                    role,
                    profile: { phone, dob },
                    addresses: [
                        { street, city, state: addrState, zip, country },
                    ],
                }),
            });
            if (res.ok) {
                // On successful register the backend sets a cookie and we navigate
                // to the complete-profile flow so users can finish their profile.
                router.push('/complete-profile');
            } else {
                const data = await res.json();
                setError(
                    data && data.error ? data.error : 'Registration failed',
                );
            }
        } catch (err) {
            setError(err.message || 'Network error');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <div className="max-w-2xl w-full bg-white rounded-xl shadow-sm p-8 md:p-12">
                <div className="mb-10 text-center">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-3">
                        Join Green Mart
                    </h1>
                    <p className="text-gray-600 text-base md:text-lg">
                        Create your account to access curated organic
                        selections.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Personal Information Section */}
                    <fieldset className="space-y-6">
                        <legend className="text-xl font-semibold text-gray-900 mb-4">
                            Personal Information
                        </legend>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label
                                    htmlFor="firstName"
                                    className="block text-sm font-medium text-gray-900 mb-2"
                                >
                                    First Name
                                </label>
                                <input
                                    id="firstName"
                                    type="text"
                                    placeholder="Jane"
                                    value={firstName}
                                    onChange={(e) =>
                                        setFirstName(e.target.value)
                                    }
                                    required
                                    className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="lastName"
                                    className="block text-sm font-medium text-gray-900 mb-2"
                                >
                                    Last Name
                                </label>
                                <input
                                    id="lastName"
                                    type="text"
                                    placeholder="Doe"
                                    value={lastName}
                                    onChange={(e) =>
                                        setLastName(e.target.value)
                                    }
                                    required
                                    className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                                />
                            </div>
                        </div>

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
                                autoComplete="new-password"
                                className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                            />
                            <p className="mt-2 text-sm text-gray-600">
                                Must be at least 8 characters long.
                            </p>
                        </div>
                    </fieldset>

                    {/* Address Section */}
                    <fieldset className="space-y-6">
                        <legend className="text-xl font-semibold text-gray-900 mb-4">
                            Address Details
                        </legend>

                        <div>
                            <label
                                htmlFor="street"
                                className="block text-sm font-medium text-gray-900 mb-2"
                            >
                                Street Address
                            </label>
                            <input
                                id="street"
                                type="text"
                                placeholder="123 Organic Way"
                                value={street}
                                onChange={(e) => setStreet(e.target.value)}
                                className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2">
                                <label
                                    htmlFor="city"
                                    className="block text-sm font-medium text-gray-900 mb-2"
                                >
                                    City
                                </label>
                                <input
                                    id="city"
                                    type="text"
                                    placeholder="Metropolis"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="zip"
                                    className="block text-sm font-medium text-gray-900 mb-2"
                                >
                                    Postal Code
                                </label>
                                <input
                                    id="zip"
                                    type="text"
                                    placeholder="10001"
                                    value={zip}
                                    onChange={(e) => setZip(e.target.value)}
                                    className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="state"
                                className="block text-sm font-medium text-gray-900 mb-2"
                            >
                                State
                            </label>
                            <input
                                id="state"
                                type="text"
                                placeholder="State"
                                value={addrState}
                                onChange={(e) => setAddrState(e.target.value)}
                                className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="country"
                                className="block text-sm font-medium text-gray-900 mb-2"
                            >
                                Country
                            </label>
                            <input
                                id="country"
                                type="text"
                                placeholder="Country"
                                value={country}
                                onChange={(e) => setCountry(e.target.value)}
                                className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="phone"
                                className="block text-sm font-medium text-gray-900 mb-2"
                            >
                                Phone Number
                            </label>
                            <input
                                id="phone"
                                type="tel"
                                placeholder="+1 (555) 123-4567"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                autoComplete="tel"
                                className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="dob"
                                className="block text-sm font-medium text-gray-900 mb-2"
                            >
                                Date of Birth
                            </label>
                            <input
                                id="dob"
                                type="date"
                                value={dob}
                                onChange={(e) => setDob(e.target.value)}
                                max={new Date().toISOString().split('T')[0]}
                                className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                            />
                        </div>
                    </fieldset>

                    {/* Role Selection Section */}
                    <fieldset className="space-y-6">
                        <legend className="text-xl font-semibold text-gray-900 mb-4">
                            I am joining as a:
                        </legend>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {[
                                {
                                    value: 'consumer',
                                    label: 'Consumer',
                                    icon: '🛍️',
                                },
                                {
                                    value: 'investor',
                                    label: 'Investor',
                                    icon: '📈',
                                },
                                {
                                    value: 'designer',
                                    label: 'Designer',
                                    icon: '🎨',
                                },
                            ].map((roleOption) => (
                                <label
                                    key={roleOption.value}
                                    className={`relative flex cursor-pointer rounded-lg p-4 transition-all ${
                                        role === roleOption.value
                                            ? 'bg-green-50 ring-2 ring-green-600'
                                            : 'bg-gray-100 hover:bg-gray-200'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="role"
                                        value={roleOption.value}
                                        checked={role === roleOption.value}
                                        onChange={(e) =>
                                            setRole(e.target.value)
                                        }
                                        className="sr-only"
                                    />
                                    <span className="flex flex-col items-center text-center w-full">
                                        <span className="text-3xl mb-2">
                                            {roleOption.icon}
                                        </span>
                                        <span className="text-sm font-medium text-gray-900">
                                            {roleOption.label}
                                        </span>
                                    </span>
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    {/* Submit Button */}
                    <div className="pt-6">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center py-4 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600"
                        >
                            {loading ? 'Creating account...' : 'Register'}
                        </button>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-800">{error}</p>
                        </div>
                    )}

                    {/* Login Link */}
                    <p className="text-center text-sm text-gray-600 mt-6">
                        Already have an account?{' '}
                        <Link
                            href="/login"
                            className="font-medium text-green-600 hover:text-green-700 transition-colors"
                        >
                            Log in
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
