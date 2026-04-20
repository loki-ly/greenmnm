/**
 * User Profile Page
 * - Displays current user's account details
 * - Shows personal info, addresses, role, account status
 * - Links to complete/edit profile page
 * - Requires authentication
 */
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

const API_BASE = "http://localhost:3000";

export default function ProfilePage() {
	const router = useRouter();
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	// Load user profile on mount
	useEffect(() => {
		let mounted = true;

		async function loadProfile() {
			setLoading(true);
			setError("");
			try {
				// Get authenticated user info
				const meRes = await fetch(`${API_BASE}/api/auth/me`, {
					credentials: "include",
				});

				if (!mounted) return;

				if (meRes.status === 401) {
					// Not logged in — redirect to login
					router.push("/login");
					return;
				}

				if (!meRes.ok) {
					throw new Error("Failed to load user info");
				}

				const meData = await meRes.json();
				const userId = meData.id || meData._id;

				// Fetch full user details (includes profile, addresses, role, status)
				const userRes = await fetch(`${API_BASE}/api/users/${userId}`, {
					credentials: "include",
				});

				if (!mounted) return;

				if (!userRes.ok) {
					throw new Error("Failed to load profile");
				}

				const userData = await userRes.json();
				setUser(userData);
			} catch (err) {
				if (mounted) {
					setError(err.message || "Failed to load profile");
					console.error(err);
				}
			} finally {
				if (mounted) {
					setLoading(false);
				}
			}
		}

		loadProfile();

		return () => {
			mounted = false;
		};
	}, [router]);

	if (loading) {
		return (
			<div className="pt-20 min-h-screen bg-slate-50 dark:bg-slate-900">
				<div className="max-w-4xl mx-auto px-4 py-8">
					<div className="text-center">
						<div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
						<p className="mt-2 text-slate-600 dark:text-slate-400">
							Loading profile...
						</p>
					</div>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="pt-20 min-h-screen bg-slate-50 dark:bg-slate-900">
				<div className="max-w-4xl mx-auto px-4 py-8">
					<div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
						<p className="text-red-700 dark:text-red-400">
							{error}
						</p>
					</div>
				</div>
			</div>
		);
	}

	if (!user) {
		return (
			<div className="pt-20 min-h-screen bg-slate-50 dark:bg-slate-900">
				<div className="max-w-4xl mx-auto px-4 py-8">
					<p className="text-slate-600 dark:text-slate-400">
						No profile data found.
					</p>
				</div>
			</div>
		);
	}

	const getRoleBadgeColor = (role) => {
		switch (role) {
			case "admin":
				return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
			case "designer":
				return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300";
			case "investor":
				return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
			default:
				return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300";
		}
	};

	const getStatusBadgeColor = (status) => {
		switch (status) {
			case "active":
				return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
			case "pending":
				return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
			case "rejected":
				return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
			case "suspended":
				return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300";
			default:
				return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300";
		}
	};

	const formatDate = (dateString) => {
		if (!dateString) return "Not provided";
		return new Date(dateString).toLocaleDateString("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	};

	return (
		<div className="pt-24 min-h-screen bg-slate-50 dark:bg-slate-900 pb-16">
			<div className="max-w-4xl mx-auto px-4 py-8">
				{/* Header */}
				<div className="mb-8">
					<h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
						My Profile
					</h1>
					<p className="text-slate-600 dark:text-slate-400">
						View and manage your account information
					</p>
				</div>

				{/* Main Content */}
				<div className="grid gap-6">
					{/* Account Status Card */}
					<div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 border border-slate-200 dark:border-slate-700">
						<div className="flex items-center justify-between mb-4">
							<h2 className="text-xl font-semibold text-slate-900 dark:text-white">
								Account Status
							</h2>
							<div className="flex gap-2">
								<span
									className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}
								>
									{user.role?.charAt(0).toUpperCase() +
										user.role?.slice(1)}
								</span>
								<span
									className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(user.status)}`}
								>
									{user.status?.charAt(0).toUpperCase() +
										user.status?.slice(1)}
								</span>
							</div>
						</div>

						{/* Account Details Grid */}
						<div className="grid md:grid-cols-2 gap-4">
							<div>
								<p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
									Account Type
								</p>
								<p className="text-base font-medium text-slate-900 dark:text-white">
									{user.role
										? user.role.charAt(0).toUpperCase() +
											user.role.slice(1)
										: "Consumer"}
								</p>
							</div>

							<div>
								<p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
									KYC Verified
								</p>
								<p className="text-base font-medium">
									<span
										className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
											user.kycVerified
												? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
												: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
										}`}
									>
										{user.kycVerified
											? "✓ Verified"
											: "⏳ Pending"}
									</span>
								</p>
							</div>

							<div>
								<p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
									Mobile Verified
								</p>
								<p className="text-base font-medium">
									<span
										className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
											user.isMobileVerified
												? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
												: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
										}`}
									>
										{user.isMobileVerified
											? "✓ Verified"
											: "⏳ Not Verified"}
									</span>
								</p>
							</div>

							<div>
								<p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
									Member Since
								</p>
								<p className="text-base font-medium text-slate-900 dark:text-white">
									{formatDate(user.createdAt)}
								</p>
							</div>
						</div>
					</div>

					{/* Personal Information Card */}
					<div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 border border-slate-200 dark:border-slate-700">
						<div className="flex items-center justify-between mb-6">
							<h2 className="text-xl font-semibold text-slate-900 dark:text-white">
								Personal Information
							</h2>
							<Link
								href="/complete-profile"
								className="text-sm px-3 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 rounded hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors"
							>
								Edit
							</Link>
						</div>

						<div className="grid md:grid-cols-2 gap-6">
							<div>
								<p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
									Full Name
								</p>
								<p className="text-base font-medium text-slate-900 dark:text-white">
									{user.name || "Not provided"}
								</p>
							</div>

							<div>
								<p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
									Email Address
								</p>
								<p className="text-base font-medium text-slate-900 dark:text-white">
									{user.email || "Not provided"}
								</p>
							</div>

							<div>
								<p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
									Phone Number
								</p>
								<p className="text-base font-medium text-slate-900 dark:text-white">
									{user.profile?.phone || "Not provided"}
								</p>
							</div>

							<div>
								<p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
									Date of Birth
								</p>
								<p className="text-base font-medium text-slate-900 dark:text-white">
									{user.profile?.dob
										? formatDate(user.profile.dob)
										: "Not provided"}
								</p>
							</div>
						</div>
					</div>

					{/* Addresses Card */}
					<div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 border border-slate-200 dark:border-slate-700">
						<div className="flex items-center justify-between mb-6">
							<h2 className="text-xl font-semibold text-slate-900 dark:text-white">
								Addresses
							</h2>
							<Link
								href="/complete-profile"
								className="text-sm px-3 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 rounded hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors"
							>
								Edit
							</Link>
						</div>

						{user.addresses && user.addresses.length > 0 ? (
							<div className="space-y-4">
								{user.addresses.map((address, idx) => (
									<div
										key={idx}
										className="bg-slate-50 dark:bg-slate-700/50 rounded p-4"
									>
										<p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">
											Address {idx + 1}
										</p>
										<div className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
											{address.street && (
												<p>{address.street}</p>
											)}
											<p>
												{[
													address.city,
													address.state,
													address.zip,
												]
													.filter(Boolean)
													.join(", ")}
											</p>
											{address.country && (
												<p>{address.country}</p>
											)}
										</div>
									</div>
								))}
							</div>
						) : (
							<p className="text-slate-500 dark:text-slate-400 text-sm">
								No addresses saved. Add one on the{" "}
								<Link
									href="/complete-profile"
									className="text-teal-600 dark:text-teal-400 hover:underline"
								>
									Edit Profile
								</Link>{" "}
								page.
							</p>
						)}
					</div>

					{/* Account Created & Updated */}
					<div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4">
						<div className="grid md:grid-cols-2 gap-4 text-sm">
							<div>
								<p className="text-slate-600 dark:text-slate-400">
									Account Created
								</p>
								<p className="font-medium text-slate-900 dark:text-white">
									{formatDate(user.createdAt)}
								</p>
							</div>
							<div>
								<p className="text-slate-600 dark:text-slate-400">
									Last Updated
								</p>
								<p className="font-medium text-slate-900 dark:text-white">
									{formatDate(user.updatedAt)}
								</p>
							</div>
						</div>
					</div>

					{/* Action Buttons */}
					<div className="flex gap-3 pt-4">
						<Link
							href="/complete-profile"
							className="flex-1 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium text-center"
						>
							Edit Profile
						</Link>
						<Link
							href="/products"
							className="flex-1 px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors font-medium text-center"
						>
							Continue Shopping
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
}
