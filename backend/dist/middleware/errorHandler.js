"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.AppError = void 0;
class AppError extends Error {
    constructor(message, status = 400) {
        super(message);
        this.status = status;
    }
}
exports.AppError = AppError;
const errorHandler = (err, _req, res, _next) => {
    const status = err instanceof AppError ? err.status : 500;
    res.status(status).json({
        message: err.message ?? 'Unexpected error',
    });
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=errorHandler.js.map