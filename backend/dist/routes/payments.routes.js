"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const transactionService_1 = require("../services/transactionService");
const dashboardService_1 = require("../services/dashboardService");
const userService_1 = require("../services/userService");
const router = (0, express_1.Router)();
const sendSchema = zod_1.z.object({
    recipient: zod_1.z.string().min(3),
    amount: zod_1.z.number().positive(),
    channel: zod_1.z.enum(['Mobile', 'UPI', 'Account']),
    note: zod_1.z.string().optional(),
    secretPin: zod_1.z.string().length(4),
});
router.post('/send', auth_1.authenticate, (req, res, next) => {
    try {
        const payload = sendSchema.parse(req.body);
        const pinValid = (0, userService_1.verifySecretPin)(req.userId, payload.secretPin);
        if (!pinValid) {
            throw new errorHandler_1.AppError('Secret PIN mismatch', 401);
        }
        const sendPayload = {
            userId: req.userId,
            recipient: payload.recipient,
            amount: payload.amount,
            channel: payload.channel,
        };
        if (payload.note) {
            sendPayload.note = payload.note;
        }
        (0, transactionService_1.sendMoney)(sendPayload);
        const dashboard = (0, dashboardService_1.fetchDashboard)(req.userId);
        res.status(201).json(dashboard);
    }
    catch (error) {
        next(error);
    }
});
router.post('/requests/:id/decision', auth_1.authenticate, (req, res, next) => {
    try {
        const schema = zod_1.z.object({
            decision: zod_1.z.enum(['approved', 'rejected']),
        });
        const { decision } = schema.parse(req.body);
        (0, transactionService_1.decideRequest)({
            userId: req.userId,
            requestId: req.params.id,
            decision,
        });
        const dashboard = (0, dashboardService_1.fetchDashboard)(req.userId);
        res.json(dashboard);
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=payments.routes.js.map