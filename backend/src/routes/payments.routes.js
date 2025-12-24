const { Router } = require('express');
const { z } = require('zod');
const { authenticate } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');
const { sendMoney, decideRequest } = require('../services/transactionService');
const { fetchDashboard } = require('../services/dashboardService');
const { verifySecretPin } = require('../services/userService');

const router = Router();

const sendSchema = z.object({
  recipient: z.string().min(3),
  amount: z.number().positive(),
  channel: z.enum(['Mobile', 'UPI', 'Account']),
  note: z.string().optional(),
  secretPin: z.string().length(4),
});

router.post('/send', authenticate, async (req, res, next) => {
  try {
    const payload = sendSchema.parse(req.body);
    const pinValid = await verifySecretPin(req.userId, payload.secretPin);
    if (!pinValid) {
      throw new AppError('Secret PIN mismatch', 401);
    }
    await sendMoney({
      userId: req.userId,
      recipient: payload.recipient,
      amount: payload.amount,
      channel: payload.channel,
      note: payload.note,
    });
    const dashboard = await fetchDashboard(req.userId);
    res.status(201).json(dashboard);
  } catch (error) {
    next(error);
  }
});

router.post('/requests/:id/decision', authenticate, async (req, res, next) => {
  try {
    const schema = z.object({
      decision: z.enum(['approved', 'rejected']),
    });
    const { decision } = schema.parse(req.body);
    await decideRequest({
      userId: req.userId,
      requestId: req.params.id,
      decision,
    });
    const dashboard = await fetchDashboard(req.userId);
    res.json(dashboard);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

