"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
const dashboardService_1 = require("../services/dashboardService");
const userService_1 = require("../services/userService");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticate, (req, res, next) => {
    try {
        const data = (0, dashboardService_1.fetchDashboard)(req.userId);
        res.json(data);
    }
    catch (error) {
        next(error);
    }
});
router.post('/auto-allow', auth_1.authenticate, (req, res, next) => {
    try {
        const schema = zod_1.z.object({ value: zod_1.z.boolean() });
        const { value } = schema.parse(req.body);
        (0, userService_1.setAutoAllowTrusted)(req.userId, value);
        const data = (0, dashboardService_1.fetchDashboard)(req.userId);
        res.json(data);
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=dashboard.routes.js.map