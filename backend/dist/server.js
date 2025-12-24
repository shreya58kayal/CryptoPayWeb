"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const env_1 = require("./config/env");
const init_1 = require("./db/init");
const routes_1 = require("./routes");
const errorHandler_1 = require("./middleware/errorHandler");
(0, init_1.initDb)();
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: env_1.config.corsOrigin,
    credentials: true,
}));
app.use((0, helmet_1.default)());
app.use(express_1.default.json({ limit: '2mb' }));
app.use((0, morgan_1.default)('dev'));
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'backend', timestamp: new Date().toISOString() });
});
app.use('/api', routes_1.apiRouter);
app.use(errorHandler_1.errorHandler);
app.listen(env_1.config.port, () => {
    console.log(`🟢 API server ready on port ${env_1.config.port}`);
});
//# sourceMappingURL=server.js.map