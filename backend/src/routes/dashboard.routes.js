const { Router } = require('express');
const { z } = require('zod');
const { authenticate } = require('../middleware/auth');
const { fetchDashboard } = require('../services/dashboardService');
const { setAutoAllowTrusted } = require('../services/userService');

const router = Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const data = await fetchDashboard(req.userId);
    res.json(data);
  } catch (error) {
    next(error);
  }
});

router.post('/auto-allow', authenticate, async (req, res, next) => {
  try {
    const schema = z.object({ value: z.boolean() });
    const { value } = schema.parse(req.body);
    await setAutoAllowTrusted(req.userId, value);
    const data = await fetchDashboard(req.userId);
    res.json(data);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

