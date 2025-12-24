const { Router } = require('express');
const authRouter = require('./auth.routes');
const dashboardRouter = require('./dashboard.routes');
const paymentsRouter = require('./payments.routes');

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/dashboard', dashboardRouter);
apiRouter.use('/payments', paymentsRouter);

module.exports = { apiRouter };

