// Register page for creating new users
import { useState } from "react";
import { useRouter } from "next/router";

export default function Register() {
	// Controlled inputs with sane defaults for easier local testing
	const [name, setName] = useState("Demo User");
	const [email, setEmail] = useState("demo@example.com");
	const [password, setPassword] = useState("demo123");
	// Role selection: consumer, investor, designer
	const [role, setRole] = useState("consumer");
	const [error, setError] = useState(null);
	const router = useRouter();

	// Submit handler posts JSON to the backend and follows redirect on success
	async function handleSubmit(e) {
		e.preventDefault();
		setError(null);
		try {
			const res = await fetch("http://localhost:3000/api/auth/register", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				// Include cookies so the backend can set a cookie-based session
				credentials: "include",
				body: JSON.stringify({ name, email, password, role }),
			});
			if (res.ok) {
				// On successful register the backend sets a cookie and we navigate
				router.push("/products");
			} else {
				const data = await res.json();
				setError(
					data && data.error ? data.error : "Registration failed",
				);
			}
		} catch (err) {
			setError(err.message || "Network error");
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
					<label className="block text-sm font-medium mb-1">
						Role
					</label>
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
//		</label>
//		<input
//			value={email}
//			onChange={(e) => setEmail(e.target.value)}
//			style={{ width: "100%", marginBottom: "1rem" }}
//		/>
//		<label style={{ display: "block", marginBottom: ".25rem" }}>
//			Password
//		</label>
//		<input
//			type="password"
//			value={password}
//			onChange={(e) => setPassword(e.target.value)}
//			style={{ width: "100%", marginBottom: "1rem" }}
//		/>
//		<button type="submit">Register</button>
//		{error && <p style={{ color: "red" }}>{error}</p>}
//	</form>
//</main>
//	);
//}
