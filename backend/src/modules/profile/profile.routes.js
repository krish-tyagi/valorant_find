import { Router } from 'express';
import { getMeProfile, getPlayerProfile, saveMeProfile } from './profile.controller.js';
import { upsertProfileSchema, userIdParamSchema } from './profile.validation.js';
import { validate } from '../../middleware/validate.middleware.js';
import { requireAuth } from '../../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/me', getMeProfile);
router.put('/me', validate(upsertProfileSchema), saveMeProfile);
router.get('/:userId', validate(userIdParamSchema), getPlayerProfile);

export default router;
