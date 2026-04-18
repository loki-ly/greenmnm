// Complete Profile page
// - Post-registration profile completion UI
// - Prefills existing profile by calling `/api/auth/me` then `/api/users/:id`
// - Uploads avatar/document via server-generated presigned S3 PUT URL
// - On successful upload the page PATCHes `/api/users/me/profile` with
//   `profile` and `addresses`. The server enforces sanitization and will
//   ignore any admin-only flags sent by the client.
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

const API_BASE = 'http://localhost:3000';
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB (must match server limit)

export default function CompleteProfile() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Profile fields
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [dob, setDob] = useState('');

    // Address (single primary address supported here)
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [addrState, setAddrState] = useState('');
    const [zip, setZip] = useState('');
    const [country, setCountry] = useState('');

    // File upload state
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');

    // Load current user info and profile to prefill the form
    useEffect(() => {
        let mounted = true;
        async function load() {
            setLoading(true);
            try {
                // Get basic auth info (id, name, email)
                const meRes = await fetch(`${API_BASE}/api/auth/me`, {
                    credentials: 'include',
                });
                if (meRes.status === 401) {
                    // Not logged in — redirect to login
                    router.push('/login');
                    return;
                }
                const me = await meRes.json();
                if (!mounted) return;
                setName(me.name || '');
                setEmail(me.email || '');

                // Fetch fuller user record (profile + addresses)
                if (me.id) {
                    const userRes = await fetch(
                        `${API_BASE}/api/users/${me.id}`,
                    );
                    if (userRes.ok) {
                        const user = await userRes.json();
                        if (!mounted) return;
                        if (user.profile) {
                            setPhone(user.profile.phone || '');
                            setDob(
                                user.profile.dob
                                    ? new Date(user.profile.dob)
                                          .toISOString()
                                          .split('T')[0]
                                    : '',
                            );
                        }
                        if (
                            Array.isArray(user.addresses) &&
                            user.addresses[0]
                        ) {
                            const a = user.addresses[0];
                            setStreet(a.street || '');
                            setCity(a.city || '');
                            setAddrState(a.state || '');
                            setZip(a.zip || '');
                            setCountry(a.country || '');
                        }
                    }
                }
            } catch (err) {
                setError(err.message || 'Failed to load profile');
            } finally {
                if (mounted) setLoading(false);
            }
        }
        load();
        return () => {
            mounted = false;
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, []);

    function handleFileChange(e) {
        setError('');
        const f = e.target.files && e.target.files[0];
        if (!f) {
            setFile(null);
            setPreviewUrl('');
            return;
        }
        if (f.size > MAX_FILE_SIZE) {
            setError('File too large (max 50MB)');
            return;
        }
        setFile(f);
        if (f.type && f.type.startsWith('image/')) {
            const url = URL.createObjectURL(f);
            setPreviewUrl(url);
        } else {
            setPreviewUrl('');
        }
    }

    // Handles presign -> direct PUT to S3 -> PATCH profile
    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSaving(true);

        // Basic client-side validation
        if (!name.trim()) {
            setError('Name is required');
            setSaving(false);
            return;
        }

        const profilePayload = { phone: String(phone || '').trim() };
        if (dob) profilePayload.dob = dob;
        const addressesPayload = [
            {
                street: String(street || '').trim(),
                city: String(city || '').trim(),
                state: String(addrState || '').trim(),
                zip: String(zip || '').trim(),
                country: String(country || '').trim(),
            },
        ];

        // If a file is selected, get a presigned URL then PUT the file
        if (file) {
            try {
                const presignRes = await fetch(
                    `${API_BASE}/api/uploads/presign`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({
                            filename: file.name,
                            contentType:
                                file.type || 'application/octet-stream',
                            size: file.size,
                        }),
                    },
                );
                if (!presignRes.ok) {
                    const data = await presignRes.json();
                    throw new Error(data?.error || 'Presign failed');
                }
                const { uploadUrl, key } = await presignRes.json();

                // Upload file directly to S3 using the presigned URL.
                // Note: do NOT send credentials with this request; presigned URL
                // contains authorization info.
                const uploadRes = await fetch(uploadUrl, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': file.type || 'application/octet-stream',
                    },
                    body: file,
                });
                if (!uploadRes.ok) {
                    throw new Error(`Upload failed (${uploadRes.status})`);
                }

                // Store only metadata in the profile. Server will use keys to
                // generate time-limited download URLs when serving files.
                profilePayload.avatar = {
                    url: key,
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    status: 'processing',
                };
            } catch (err) {
                setError(err.message || 'Upload error');
                setSaving(false);
                return;
            }
        }

        // Send profile update to backend. `sanitizeUserInput` server-side will
        // strip any forbidden fields and normalize input.
        try {
            const res = await fetch(`${API_BASE}/api/users/me/profile`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    name: String(name || '').trim(),
                    profile: profilePayload,
                    addresses: addressesPayload,
                }),
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data?.error || 'Profile update failed');
            }
            setSuccess('Profile saved');
            // Navigate to products (or wherever is appropriate)
            router.push('/products');
        } catch (err) {
            setError(err.message || 'Failed to save profile');
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
                <div className="max-w-2xl w-full bg-white rounded-xl shadow-sm p-8 md:p-12 text-center">
                    <p className="text-gray-600">Loading your profile…</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <div className="max-w-2xl w-full bg-white rounded-xl shadow-sm p-8 md:p-12">
                <div className="mb-10 text-center">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-3">
                        Complete Your Profile
                    </h1>
                    <p className="text-gray-600 text-base md:text-lg">
                        Finalize your information to access all features.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Personal Information Section */}
                    <fieldset className="space-y-6">
                        <legend className="text-xl font-semibold text-gray-900 mb-4">
                            Personal Information
                        </legend>

                        <div>
                            <label
                                htmlFor="name"
                                className="block text-sm font-medium text-gray-900 mb-2"
                            >
                                Full Name
                            </label>
                            <input
                                id="name"
                                type="text"
                                placeholder="Jane Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="block w-full bg-gray-100 rounded-lg py-3 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-colors"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-gray-900 mb-2"
                            >
                                Email (read-only)
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                readOnly
                                className="block w-full bg-gray-200 rounded-lg py-3 px-4 text-gray-700 cursor-not-allowed opacity-75"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                        </div>
                    </fieldset>

                    {/* Address Section */}
                    <fieldset className="space-y-6">
                        <legend className="text-xl font-semibold text-gray-900 mb-4">
                            Primary Address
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

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                    onChange={(e) =>
                                        setAddrState(e.target.value)
                                    }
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
                        </div>
                    </fieldset>

                    {/* File Upload Section */}
                    <fieldset className="space-y-6">
                        <legend className="text-xl font-semibold text-gray-900 mb-4">
                            Profile Photo
                        </legend>

                        <div>
                            <label
                                htmlFor="avatar"
                                className="block text-sm font-medium text-gray-900 mb-2"
                            >
                                Upload Avatar or Document (optional, max 50MB)
                            </label>
                            <div className="flex items-center justify-center w-full">
                                <label
                                    htmlFor="avatar"
                                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
                                >
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <span className="text-2xl mb-2">
                                            📁
                                        </span>
                                        <p className="text-sm text-gray-600">
                                            Click to upload or drag and drop
                                        </p>
                                    </div>
                                    <input
                                        id="avatar"
                                        type="file"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                </label>
                            </div>

                            {previewUrl && (
                                <div className="mt-6">
                                    <p className="text-sm font-medium text-gray-900 mb-3">
                                        Preview:
                                    </p>
                                    <img
                                        src={previewUrl}
                                        alt="preview"
                                        className="max-w-xs max-h-48 rounded-lg shadow-sm border border-gray-200"
                                    />
                                </div>
                            )}

                            {file && (
                                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                    <p className="text-sm text-blue-800">
                                        <strong>File selected:</strong>{' '}
                                        {file.name} (
                                        {(file.size / 1024 / 1024).toFixed(2)}{' '}
                                        MB)
                                    </p>
                                </div>
                            )}
                        </div>
                    </fieldset>

                    {/* Submit Button */}
                    <div className="pt-6">
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full flex justify-center py-4 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600"
                        >
                            {saving ? 'Saving profile…' : 'Save Profile'}
                        </button>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-800">{error}</p>
                        </div>
                    )}

                    {/* Success Message */}
                    {success && (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                            <p className="text-sm text-green-800">{success}</p>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}
