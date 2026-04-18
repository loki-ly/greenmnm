/**
 * Header component
 * - Shows navigation and current authenticated user (if any)
 * - Fetches `/api/auth/me` on mount and displays Login/Register or user+Logout
 */
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

export default function Header() {
	const [user, setUser] = useState(null);
	const router = useRouter();

	useEffect(() => {
		let mounted = true;

		async function fetchMe() {
			try {
				const res = await fetch("http://localhost:3000/api/auth/me", {
					credentials: "include",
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
			await fetch("http://localhost:3000/api/auth/logout", {
				method: "POST",
				credentials: "include",
			});
			setUser(null);
			router.push("/login");
		} catch (err) {
			console.error(err);
		}
	}

	return (
		<header className="bg-white border-b border-gray-200">
			<div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
				<div>
					<Link
						href="/"
						className="mr-4 text-gray-700 hover:text-gray-900"
					>
						Home
					</Link>
					<Link
						href="/products"
						className="text-gray-700 hover:text-gray-900"
					>
						Products
					</Link>
				</div>
				<div>
					{user ? (
						<>
							<span className="mr-4 text-gray-700">
								Hi, {user.name || user.email}
							</span>
							{/* Quick link to complete profile after registration */}
							<Link href="/complete-profile" className="mr-4 text-blue-600 hover:underline">
								Complete profile
							</Link>
							<button
								onClick={handleLogout}
								className="px-3 py-1 bg-red-500 text-white rounded"
							>
								Logout
							</button>
						</>
					) : (
						<>
							<Link
								href="/login"
								className="mr-4 text-blue-600 hover:underline"
							>
								Login
							</Link>
							<Link
								href="/register"
								className="text-blue-600 hover:underline"
							>
								Register
							</Link>
						</>
					)}
				</div>
			</div>
		</header>
	);
}
