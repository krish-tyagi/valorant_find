import { Router } from 'express';
import {
  createRequest,
  getSummary,
  listIncoming,
  listSent,
  respond,
} from './requests.controller.js';
import {
  createRequestSchema,
  listIncomingQuerySchema,
  respondRequestSchema,
} from './requests.validation.js';
import { validate } from '../../middleware/validate.middleware.js';
import { requireAuth } from '../../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.post('/', validate(createRequestSchema), createRequest);
router.get('/incoming', validate(listIncomingQuerySchema), listIncoming);
router.get('/sent', listSent);
router.get('/summary', getSummary);
router.patch('/:requestId/respond', validate(respondRequestSchema), respond);

export default router;
