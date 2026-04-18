// Register page for creating new users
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

export default function Register() {
    // Controlled inputs with sane defaults for easier local testing
    const [name, setName] = useState('Demo User');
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
    const router = useRouter();

    // Submit handler posts JSON to the backend and follows redirect on success
    async function handleSubmit(e) {
        e.preventDefault();
        setError(null);
        const nameTrim = String(name || '').trim();
        const normalizedEmail = String(email || '')
            .trim()
            .toLowerCase();
        if (!nameTrim) return setError('Name is required');
        if (!normalizedEmail) return setError('Email is required');
        if (!password || password.length < 6)
            return setError('Password must be at least 6 characters');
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
        }
    }

    return (
        <div className="max-w-md mx-auto bg-white rounded shadow-sm p-6">
            <h1 className="text-2xl font-bold mb-4">Create account</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">
                        Name
                    </label>
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full border rounded px-3 py-2"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">
                        Email - (required)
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
                        autoComplete="new-password"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium ">Role</label>
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full border rounded px-3 py-2"
                    >
                        <option value="consumer">Consumer</option>
                        <option value="investor">Investor</option>
                        <option value="designer">Designer</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">
                        Phone - (required)
                    </label>
                    <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full border rounded px-3 py-2"
                        autoComplete="tel"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">
                        Date of birth
                    </label>
                    <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full border rounded px-3 py-2"
                        max={new Date().toISOString().split('T')[0]}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">
                        Address - (required)
                    </label>
                    <input
                        placeholder="Street"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        className="w-full border rounded px-3 py-2 mb-2"
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <input
                            placeholder="City"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                        <input
                            placeholder="State"
                            value={addrState}
                            onChange={(e) => setAddrState(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                        <input
                            placeholder="ZIP"
                            value={zip}
                            onChange={(e) => setZip(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                        <input
                            placeholder="Country"
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                </div>

                <div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white py-2 rounded"
                    >
                        Create account
                    </button>
                </div>

                {error && <p className="text-red-600">{error}</p>}
            </form>
        </div>
    );
}
