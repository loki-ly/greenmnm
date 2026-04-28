const orderModel = require("../../models/orderModel");
const { logger } = require("../utils/logger");

async function triggerRefundsForSquad(squadId) {
	const refundable = await orderModel.findBySquadAndPaymentStatuses(squadId, [
		"captured",
		"authorized",
	]);

	// Stub: this is where payment-provider refund calls will be integrated.
	logger.info("Refund stub triggered for squad", {
		squadId,
		orders: refundable.map((order) => order.order_id),
		count: refundable.length,
	});

	return {
		squadId,
		refund_requested_count: refundable.length,
		order_ids: refundable.map((order) => order.order_id),
	};
}

module.exports = {
	triggerRefundsForSquad,
};
