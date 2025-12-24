"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const errorHandler_1 = require("../middleware/errorHandler");
const userService_1 = require("../services/userService");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const signupSchema = zod_1.z.object({
    name: zod_1.z.string().min(3),
    email: zod_1.z.string().email(),
    mobile: zod_1.z.string().min(8),
    password: zod_1.z.string().min(6),
});
router.post('/signup', (req, res, next) => {
    try {
        const payload = signupSchema.parse(req.body);
        const existing = (0, userService_1.findUserByMobile)(payload.mobile);
        if (existing) {
            throw new errorHandler_1.AppError('Mobile already registered', 409);
        }
        const user = (0, userService_1.createUser)(payload);
        const token = (0, auth_1.signToken)({ userId: user.id });
        res.status(201).json({ token, user });
    }
    catch (error) {
        next(error);
    }
});
const loginSchema = zod_1.z.object({
    mobile: zod_1.z.string().min(8),
    password: zod_1.z.string().min(4),
});
router.post('/login', (req, res, next) => {
    try {
        const payload = loginSchema.parse(req.body);
        const record = (0, userService_1.findUserByMobile)(payload.mobile);
        if (!record) {
            throw new errorHandler_1.AppError('Invalid credentials', 401);
        }
        if (!bcryptjs_1.default.compareSync(payload.password, record.password_hash)) {
            throw new errorHandler_1.AppError('Invalid credentials', 401);
        }
        const token = (0, auth_1.signToken)({ userId: record.id });
        res.json({ token, user: (0, userService_1.toSafeUser)(record) });
    }
    catch (error) {
        next(error);
    }
});
router.get('/profile', auth_1.authenticate, (req, res, next) => {
    try {
        const userRow = (0, userService_1.getUserById)(req.userId);
        if (!userRow) {
            throw new errorHandler_1.AppError('User not found', 404);
        }
        res.json({ user: (0, userService_1.toSafeUser)(userRow) });
    }
    catch (error) {
        next(error);
    }
});
const linkSchema = zod_1.z.object({
    nickname: zod_1.z.string().default('Primary Account'),
    accountNumber: zod_1.z.string().optional(),
    ifsc: zod_1.z.string().optional(),
    upiId: zod_1.z.string().optional(),
    secretPin: zod_1.z.string().length(4),
});
router.post('/link-bank', auth_1.authenticate, (req, res, next) => {
    try {
        const payload = linkSchema.parse(req.body);
        const linkPayload = {
            userId: req.userId,
            nickname: payload.nickname,
            secretPin: payload.secretPin,
        };
        if (payload.accountNumber) {
            linkPayload.accountNumber = payload.accountNumber;
        }
        if (payload.ifsc) {
            linkPayload.ifsc = payload.ifsc;
        }
        if (payload.upiId) {
            linkPayload.upiId = payload.upiId;
        }
        (0, userService_1.linkBankAccount)(linkPayload);
        const updated = (0, userService_1.getUserById)(req.userId);
        res.json({ user: (0, userService_1.toSafeUser)(updated) });
    }
    catch (error) {
        next(error);
    }
});
router.post('/verify-pin', auth_1.authenticate, (req, res, next) => {
    try {
        const schema = zod_1.z.object({ pin: zod_1.z.string().length(4) });
        const { pin } = schema.parse(req.body);
        const valid = (0, userService_1.verifySecretPin)(req.userId, pin);
        if (!valid) {
            throw new errorHandler_1.AppError('Invalid secret PIN', 401);
        }
        res.json({ valid: true });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=auth.routes.js.map