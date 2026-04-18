// Login page: authenticates via email/password and sets cookie-based session
import { useState } from "react";
import { useRouter } from "next/router";

export default function Login() {
	const [email, setEmail] = useState("demo@example.com");
	const [password, setPassword] = useState("demo123");
	const [error, setError] = useState(null);
	const router = useRouter();

	// Submit credentials to backend; backend will set an HTTP-only cookie on success
	async function handleSubmit(e) {
		e.preventDefault();
		setError(null);
		try {
			const res = await fetch("http://localhost:3000/api/auth/login", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({ email, password }),
			});
			if (res.ok) {
				// Redirect to products after successful login
				router.push("/products");
			} else {
				const data = await res.json();
				setError(data && data.message ? data.message : "Login failed");
			}
		} catch (err) {
			setError(err.message || "Network error");
		}
	}

	return (
		<main style={{ maxWidth: "480px", margin: "2rem auto" }}>
			<div className="max-w-md mx-auto bg-white rounded shadow-sm p-6">
				<h1 className="text-2xl font-bold mb-4">Sign in</h1>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div>
						<label className="block text-sm font-medium mb-1">
							Email
						</label>
						<input
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="w-full border rounded px-3 py-2"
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
						>
							Login
						</button>
					</div>
					{error && <p className="text-red-600">{error}</p>}
				</form>
			</div>
		</main>
	);
}
