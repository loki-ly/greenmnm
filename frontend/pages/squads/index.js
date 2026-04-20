import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import { squadApi } from "../../utils/api";

function formatRemaining(seconds) {
	const safe = Math.max(0, Number(seconds || 0));
	const minutes = Math.floor(safe / 60)
		.toString()
		.padStart(2, "0");
	const secs = (safe % 60).toString().padStart(2, "0");
	return `${minutes}:${secs}`;
}

export default function MySquadsPage() {
	const router = useRouter();
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [squads, setSquads] = useState([]);

	useEffect(() => {
		let mounted = true;

		async function fetchSquads() {
			setLoading(true);
			setError("");
			try {
				const result = await squadApi.mySquads();
				if (!mounted) {
					return;
				}

				setSquads(Array.isArray(result) ? result : []);
			} catch (err) {
				if (!mounted) {
					return;
				}

				if (err.status === 401) {
					router.push("/login?next=%2Fsquads");
					return;
				}

				setError(err.message || "Failed to load your squads");
			} finally {
				if (mounted) {
					setLoading(false);
				}
			}
		}

		fetchSquads();

		return () => {
			mounted = false;
		};
	}, [router]);

	return (
		<div className="pt-24 min-h-screen bg-slate-50 pb-14">
			<div className="max-w-5xl mx-auto px-4">
				<div className="mb-6 flex items-center justify-between gap-3">
					<div>
						<h1 className="text-2xl font-bold text-slate-900">
							My Squads
						</h1>
						<p className="text-sm text-slate-600">
							Track the squads you created or joined.
						</p>
					</div>
					<Link
						href="/products"
						className="text-teal-700 hover:underline text-sm"
					>
						Browse products
					</Link>
				</div>

				{error && (
					<div className="mb-4 p-3 rounded bg-red-50 text-red-700 text-sm border border-red-200">
						{error}
					</div>
				)}

				{loading ? (
					<div className="bg-white rounded-xl shadow p-6 border border-slate-200 text-slate-600">
						Loading squads...
					</div>
				) : squads.length === 0 ? (
					<div className="bg-white rounded-xl shadow p-6 border border-slate-200">
						<p className="text-slate-700 mb-3">
							No squads yet. Start one from a product page.
						</p>
						<Link
							href="/products"
							className="text-teal-700 hover:underline"
						>
							Go to products
						</Link>
					</div>
				) : (
					<div className="grid md:grid-cols-2 gap-4">
						{squads.map((squad) => {
							const count = Number(squad.count || 0);
							const capacity = Number(squad.capacity_locked || 0);
							const percent =
								capacity > 0
									? Math.min(100, (count / capacity) * 100)
									: 0;

							return (
								<div
									key={squad.squad_id}
									className="bg-white rounded-xl shadow p-5 border border-slate-200"
								>
									<div className="flex items-start justify-between gap-3 mb-2">
										<div>
											<div className="text-sm text-slate-500">
												Squad ID
											</div>
											<div className="font-semibold text-slate-900 break-all">
												{squad.squad_id}
											</div>
										</div>
										<span className="text-xs px-2 py-1 rounded bg-slate-100 text-slate-700 capitalize">
											{squad.status}
										</span>
									</div>

									<div className="text-sm text-slate-700 mb-3">
										Role:{" "}
										{squad.is_leader ? "Leader" : "Member"}
									</div>

									<div className="text-sm text-slate-700 mb-1">
										Members: {count}/{capacity || "-"}
									</div>
									<div className="h-2 bg-slate-100 rounded mb-3">
										<div
											className="h-2 bg-emerald-500 rounded transition-all"
											style={{ width: `${percent}%` }}
										/>
									</div>

									<div className="text-xs text-slate-500 mb-4">
										Time left:{" "}
										{formatRemaining(squad.remaining_sec)}
									</div>

									<Link
										href={`/squads/${squad.squad_id}`}
										className="inline-block px-3 py-2 rounded bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
									>
										View squad
									</Link>
								</div>
							);
						})}
					</div>
				)}
			</div>
		</div>
	);
}
