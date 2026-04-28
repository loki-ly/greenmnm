const USER_ROLES = Object.freeze(["consumer", "investor", "designer", "admin"]);
const SQUAD_STATUSES = Object.freeze([
	"active",
	"full",
	"expired",
	"shipped",
	"completed",
	"failed",
]);
const SQUAD_MEMBER_PICKUP_STATUSES = Object.freeze([
	"pending",
	"collected",
	"disputed",
]);
const ORDER_PAYMENT_STATUSES = Object.freeze([
	"pending",
	"authorized",
	"captured",
	"failed",
	"refunded",
]);
const VOLUME_TIERS = Object.freeze(["small", "medium", "large"]);

const MIN_SQUAD_CAPACITY = 3;
const MAX_SQUAD_CAPACITY = 10;
const DEFAULT_SQUAD_CAPACITY = 7;
const SQUAD_EXPIRY_SECONDS = 30 * 60;
const CART_LOCK_SECONDS = 10 * 60;
const SQUAD_GRACE_SECONDS = 5 * 60;

function normalizeRole(role) {
	if (!role) {
		return null;
	}

	const normalized = String(role).toLowerCase();
	return USER_ROLES.includes(normalized) ? normalized : null;
}

function normalizeSquadStatus(status) {
	if (!status) {
		return null;
	}

	const normalized = String(status).toLowerCase();
	return SQUAD_STATUSES.includes(normalized) ? normalized : null;
}

module.exports = {
	USER_ROLES,
	SQUAD_STATUSES,
	SQUAD_MEMBER_PICKUP_STATUSES,
	ORDER_PAYMENT_STATUSES,
	VOLUME_TIERS,
	MIN_SQUAD_CAPACITY,
	MAX_SQUAD_CAPACITY,
	DEFAULT_SQUAD_CAPACITY,
	SQUAD_EXPIRY_SECONDS,
	CART_LOCK_SECONDS,
	SQUAD_GRACE_SECONDS,
	normalizeRole,
	normalizeSquadStatus,
};
