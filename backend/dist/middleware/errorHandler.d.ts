import { NextFunction, Request, Response } from 'express';
export declare class AppError extends Error {
    status: number;
    constructor(message: string, status?: number);
}
export declare const errorHandler: (err: Error | AppError, _req: Request, res: Response, _next: NextFunction) => void;
//# sourceMappingURL=errorHandler.d.ts.map