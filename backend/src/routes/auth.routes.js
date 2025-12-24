const { Router } = require('express');
const { z } = require('zod');
const bcrypt = require('bcryptjs');
const { AppError } = require('../middleware/errorHandler');
const {
  createUser,
  findUserByMobile,
  getUserById,
  linkBankAccount,
  toSafeUser,
  verifySecretPin,
} = require('../services/userService');
const { signToken, authenticate } = require('../middleware/auth');

const router = Router();

const signupSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  mobile: z.string().min(8),
  password: z.string().min(6),
});

router.post('/signup', async (req, res, next) => {
  try {
    const payload = signupSchema.parse(req.body);
    const existing = await findUserByMobile(payload.mobile);
    if (existing) {
      throw new AppError('Mobile already registered', 409);
    }
    const user = await createUser(payload);
    const token = signToken({ userId: user.id });
    res.status(201).json({ token, user });
  } catch (error) {
    next(error);
  }
});

const loginSchema = z.object({
  mobile: z.string().min(8),
  password: z.string().min(4),
});

router.post('/login', async (req, res, next) => {
  try {
    const payload = loginSchema.parse(req.body);
    const record = await findUserByMobile(payload.mobile);
    if (!record) {
      throw new AppError('Invalid credentials', 401);
    }
    if (!bcrypt.compareSync(payload.password, record.password_hash)) {
      throw new AppError('Invalid credentials', 401);
    }
    const token = signToken({ userId: record._id.toString() });
    res.json({ token, user: toSafeUser(record) });
  } catch (error) {
    next(error);
  }
});

router.get('/profile', authenticate, async (req, res, next) => {
  try {
    const userRow = await getUserById(req.userId);
    if (!userRow) {
      throw new AppError('User not found', 404);
    }
    res.json({ user: toSafeUser(userRow) });
  } catch (error) {
    next(error);
  }
});

const linkSchema = z.object({
  nickname: z.string().default('Primary Account'),
  accountNumber: z.string().optional(),
  ifsc: z.string().optional(),
  upiId: z.string().optional(),
  secretPin: z.string().length(4),
});

router.post('/link-bank', authenticate, async (req, res, next) => {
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
    await linkBankAccount(linkPayload);
    const updated = await getUserById(req.userId);
    res.json({ user: toSafeUser(updated) });
  } catch (error) {
    next(error);
  }
});

router.post('/verify-pin', authenticate, async (req, res, next) => {
  try {
    const schema = z.object({ pin: z.string().length(4) });
    const { pin } = schema.parse(req.body);
    const valid = await verifySecretPin(req.userId, pin);
    if (!valid) {
      throw new AppError('Invalid secret PIN', 401);
    }
    res.json({ valid: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

