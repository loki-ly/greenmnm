const express = require("express");

const authJwt = require("../middlewares/authJwt");
const rateLimitRedis = require("../middlewares/rateLimitRedis");
const validateRequest = require("../middlewares/validateRequest");
const {
	createSquadSchema,
	squadIdParamsSchema,
	joinSquadSchema,
	checkoutSchema,
} = require("../src/validators/schema");
const squadController = require("../controllers/squadController");

const router = express.Router();

router.use(authJwt);

router.get(
	"/my",
	rateLimitRedis({
		prefix: "squads:my",
		windowSeconds: 30,
		maxRequests: 30,
	}),
	squadController.getMySquads,
);

router.post(
	"/",
	rateLimitRedis({
		prefix: "squads:create",
		windowSeconds: 60,
		maxRequests: 10,
	}),
	validateRequest(createSquadSchema, "body"),
	squadController.createSquad,
);

router.get(
	"/:id/status",
	rateLimitRedis({
		prefix: "squads:status",
		windowSeconds: 30,
		maxRequests: 60,
	}),
	validateRequest(squadIdParamsSchema, "params"),
	squadController.getSquadStatus,
);

router.post(
	"/:id/join",
	rateLimitRedis({
		prefix: "squads:join",
		windowSeconds: 60,
		maxRequests: 20,
	}),
	validateRequest(squadIdParamsSchema, "params"),
	validateRequest(joinSquadSchema, "body"),
	squadController.joinSquad,
);

router.post(
	"/:id/checkout",
	rateLimitRedis({
		prefix: "squads:checkout",
		windowSeconds: 60,
		maxRequests: 20,
	}),
	validateRequest(squadIdParamsSchema, "params"),
	validateRequest(checkoutSchema, "body"),
	squadController.checkoutSquad,
);

module.exports = router;
