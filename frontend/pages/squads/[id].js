import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import { squadApi } from "../../utils/api";

function makeIdempotencyKey(squadId) {
	const random = Math.random().toString(36).slice(2);
	return `frontend-${squadId}-${Date.now()}-${random}`;
}

function formatRemaining(seconds) {
	const safe = Math.max(0, Number(seconds || 0));
	const minutes = Math.floor(safe / 60)
		.toString()
		.padStart(2, "0");
	const secs = (safe % 60).toString().padStart(2, "0");
	return `${minutes}:${secs}`;
}

export default function SquadDetailsPage() {
	const router = useRouter();
	const { id } = router.query;

	const [statusData, setStatusData] = useState(null);
	const [error, setError] = useState("");
	const [joining, setJoining] = useState(false);
	const [checkingOut, setCheckingOut] = useState(false);
	const [joinedData, setJoinedData] = useState(null);
	const [checkoutData, setCheckoutData] = useState(null);

	const idempotencyKey = useMemo(
		() => (id ? makeIdempotencyKey(id) : ""),
		[id],
	);

	useEffect(() => {
		if (!id) {
			return;
		}

		let mounted = true;

		async function fetchStatus() {
			try {
				const next = await squadApi.getStatus(id);
				if (!mounted) {
					return;
				}

				setStatusData(next);
				setError("");
			} catch (err) {
				if (!mounted) {
					return;
				}

				if (err.status === 401) {
					router.push(
						`/login?next=${encodeURIComponent(`/squads/${id}`)}`,
					);
					return;
				}

				setError(err.message || "Failed to fetch squad status");
			}
		}

		fetchStatus();
		const intervalId = setInterval(fetchStatus, 5000);

		return () => {
			mounted = false;
			clearInterval(intervalId);
		};
	}, [id, router]);

	const handleJoinSquad = async () => {
		if (!id) {
			return;
		}

		setJoining(true);
		setError("");
		try {
			const result = await squadApi.join(id);
			setJoinedData(result);
		} catch (err) {
			if (err.status === 401) {
				router.push(
					`/login?next=${encodeURIComponent(`/squads/${id}`)}`,
				);
				return;
			}

			setError(err.message || "Failed to join squad");
		} finally {
			setJoining(false);
		}
	};

	const handleCheckout = async () => {
		if (!id) {
			return;
		}

		setCheckingOut(true);
		setError("");
		try {
			const payload = {
				payment_method: "placeholder",
				idempotency_key: idempotencyKey,
			};
			const result = await squadApi.checkout(id, payload, idempotencyKey);
			setCheckoutData(result);
		} catch (err) {
			if (err.status === 401) {
				router.push(
					`/login?next=${encodeURIComponent(`/squads/${id}`)}`,
				);
				return;
			}

			setError(err.message || "Unable to submit placeholder checkout");
		} finally {
			setCheckingOut(false);
		}
	};

	if (!id) {
		return <div className="p-6">Loading squad...</div>;
	}

	const memberCount = Number(statusData?.count || 0);
	const capacity = Number(statusData?.capacity_locked || 0);
	const threshold = Number(statusData?.threshold || 3);
	const progressPercent =
		capacity > 0 ? Math.min(100, (memberCount / capacity) * 100) : 0;

	return (
		<div className="pt-24 min-h-screen bg-slate-50 pb-14">
			<div className="max-w-3xl mx-auto px-4">
				<div className="mb-5">
					<Link
						href="/products"
						className="text-teal-700 hover:underline"
					>
						← Back to products
					</Link>
				</div>

				<div className="bg-white rounded-xl shadow p-6 border border-slate-200">
					<h1 className="text-2xl font-bold text-slate-900 mb-2">
						Squad Purchase
					</h1>
					<p className="text-sm text-slate-600 mb-4">
						Squad ID: {id}
					</p>

					{error && (
						<div className="mb-4 p-3 rounded bg-red-50 text-red-700 text-sm border border-red-200">
							{error}
						</div>
					)}

					<div className="grid sm:grid-cols-3 gap-3 mb-5">
						<div className="rounded border border-slate-200 p-3">
							<div className="text-xs text-slate-500">Status</div>
							<div className="text-lg font-semibold capitalize">
								{statusData?.status || "loading"}
							</div>
						</div>
						<div className="rounded border border-slate-200 p-3">
							<div className="text-xs text-slate-500">
								Members
							</div>
							<div className="text-lg font-semibold">
								{memberCount}/{capacity || "-"}
							</div>
						</div>
						<div className="rounded border border-slate-200 p-3">
							<div className="text-xs text-slate-500">
								Time Left
							</div>
							<div className="text-lg font-semibold">
								{formatRemaining(statusData?.remaining_sec)}
							</div>
						</div>
					</div>

					<div className="mb-5">
						<div className="flex justify-between text-sm text-slate-600 mb-1">
							<span>Progress to full capacity</span>
							<span>{progressPercent.toFixed(0)}%</span>
						</div>
						<div className="h-2 bg-slate-100 rounded">
							<div
								className="h-2 bg-emerald-500 rounded transition-all"
								style={{ width: `${progressPercent}%` }}
							/>
						</div>
						<p className="text-xs text-slate-500 mt-2">
							Minimum threshold to ship: {threshold}
						</p>
					</div>

					<div className="grid sm:grid-cols-2 gap-3 mb-4">
						<button
							onClick={handleJoinSquad}
							disabled={joining || !!joinedData}
							className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold"
						>
							{joining
								? "Joining..."
								: joinedData
									? "Joined"
									: "Join Squad"}
						</button>
						<button
							onClick={handleCheckout}
							disabled={checkingOut || !joinedData}
							className="px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-semibold"
						>
							{checkingOut
								? "Submitting..."
								: "Proceed to Payment (Soon)"}
						</button>
					</div>

					{joinedData && (
						<div className="mb-3 p-3 rounded bg-blue-50 border border-blue-200 text-blue-800 text-sm">
							Joined squad successfully. Member ID:{" "}
							{joinedData.member_id}
						</div>
					)}

					{checkoutData && (
						<div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
							<div className="font-semibold mb-1">
								Payment placeholder
							</div>
							<div>
								{checkoutData.message ||
									"Payment flow is not available yet."}
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
