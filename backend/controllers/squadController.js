const squadService = require("../services/squadService");

exports.createSquad = async (req, res, next) => {
	try {
		const result = await squadService.createSquad({
			leaderUserId: req.user.id,
			productId: req.body.product_id,
		});

		if (result.error) {
			return res
				.status(result.error.status)
				.json({ error: result.error.message });
		}

		return res.status(201).json(result.data);
	} catch (error) {
		next(error);
	}
};

exports.getSquadStatus = async (req, res, next) => {
	try {
		const result = await squadService.getSquadStatus(req.params.id);
		if (result.error) {
			return res
				.status(result.error.status)
				.json({ error: result.error.message });
		}

		return res.json(result.data);
	} catch (error) {
		next(error);
	}
};

exports.getMySquads = async (req, res, next) => {
	try {
		const result = await squadService.getMySquads(req.user.id);
		if (result.error) {
			return res
				.status(result.error.status)
				.json({ error: result.error.message });
		}

		return res.json(result.data);
	} catch (error) {
		next(error);
	}
};

exports.joinSquad = async (req, res, next) => {
	try {
		const result = await squadService.joinSquad({
			squadId: req.params.id,
			memberUserId: req.user.id,
		});

		if (result.error) {
			return res
				.status(result.error.status)
				.json({ error: result.error.message });
		}

		return res
			.status(result.data.already_joined ? 200 : 201)
			.json(result.data);
	} catch (error) {
		next(error);
	}
};

exports.checkoutSquad = async (req, res, next) => {
	try {
		const idempotencyKey =
			req.get("Idempotency-Key") || req.body.idempotency_key || null;

		if (!idempotencyKey) {
			return res
				.status(400)
				.json({ error: "Idempotency-Key header is required" });
		}

		const result = await squadService.checkoutSquad({
			squadId: req.params.id,
			memberUserId: req.user.id,
			paymentMethod: req.body.payment_method,
			idempotencyKey,
		});

		if (result.error) {
			return res
				.status(result.error.status)
				.json({ error: result.error.message });
		}

		return res.json(result.data);
	} catch (error) {
		next(error);
	}
};
