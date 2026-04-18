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

    return (
        <main style={{ maxWidth: '720px', margin: '2rem auto' }}>
            <div className="bg-white rounded shadow-sm p-6">
                <h1 className="text-2xl font-bold mb-4">
                    Complete your profile
                </h1>
                {loading ? (
                    <p>Loading…</p>
                ) : (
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
                                Email (read-only)
                            </label>
                            <input
                                value={email}
                                readOnly
                                className="w-full border rounded px-3 py-2 bg-gray-50"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Phone
                            </label>
                            <input
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full border rounded px-3 py-2"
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
                                Primary address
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
                                    onChange={(e) =>
                                        setAddrState(e.target.value)
                                    }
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
                            <label className="block text-sm font-medium mb-1 col-span-7">
                                Upload avatar / document (optional, max 50MB)
                            </label>
                            <input
                                type="file"
                                className="w-min font-medium hover:cursor-pointer"
                                onChange={handleFileChange}
                            />
                            {previewUrl && (
                                <div className="mt-2 ">
                                    <img
                                        src={previewUrl}
                                        alt="preview"
                                        style={{
                                            maxWidth: 200,
                                            maxHeight: 200,
                                        }}
                                    />
                                </div>
                            )}
                        </div>

                        <div>
                            <button
                                type="submit"
                                className="w-full bg-blue-600 text-white py-2 rounded"
                                disabled={saving}
                            >
                                {saving ? 'Saving…' : 'Save profile'}
                            </button>
                        </div>

                        {error && <p className="text-red-600">{error}</p>}
                        {success && <p className="text-green-600">{success}</p>}
                    </form>
                )}
            </div>
        </main>
    );
}
