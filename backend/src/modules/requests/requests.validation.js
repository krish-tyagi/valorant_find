import { z } from 'zod';
import { ROLES } from '../../constants/valorant.js';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export const createRequestSchema = z.object({
  body: z.object({
    postId: z.string().regex(OBJECT_ID_REGEX, 'Invalid post ID.'),
    offeredRole: z
      .union([z.literal(''), z.enum(ROLES)])
      .optional()
      .default(''),
    message: z
      .string()
      .trim()
      .max(200, 'Message must be at most 200 characters.')
      .optional()
      .default(''),
  }),
});

export const respondRequestSchema = z.object({
  params: z.object({
    requestId: z.string().regex(OBJECT_ID_REGEX, 'Invalid request ID.'),
  }),
  body: z.object({
    action: z.enum(['accept', 'decline'], {
      error: 'Action must be accept or decline.',
    }),
    partyCode: z
      .string()
      .trim()
      .max(20, 'Party code must be at most 20 characters.')
      .transform((val) => val.toUpperCase())
      .optional()
      .default(''),
  }),
});

export const listIncomingQuerySchema = z.object({
  query: z.object({
    postId: z.string().regex(OBJECT_ID_REGEX, 'Invalid post ID.').optional(),
    status: z.enum(['pending', 'accepted', 'declined']).optional(),
  }),
});
