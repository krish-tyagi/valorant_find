import { z } from 'zod';
import {
  GAME_MODES,
  LANGUAGES,
  PLAYSTYLES,
  RANKS,
  ROLES,
  SERVERS,
  getRankTier,
} from '../../constants/valorant.js';

const basePostBody = {
  title: z
    .string({ error: 'Title is required.' })
    .trim()
    .min(5, 'Title must be at least 5 characters.')
    .max(80, 'Title must be at most 80 characters.'),
  note: z
    .string()
    .trim()
    .max(300, 'Note must be at most 300 characters.')
    .optional()
    .default(''),
  server: z.enum(SERVERS, { error: 'Please select a valid server.' }),
  mode: z.enum(GAME_MODES, { error: 'Please select a valid game mode.' }),
  minRank: z.enum(RANKS, { error: 'Please select a valid minimum rank.' }),
  maxRank: z.enum(RANKS, { error: 'Please select a valid maximum rank.' }),
  rolesNeeded: z
    .array(z.enum(ROLES))
    .min(1, 'Select at least 1 role you need.')
    .max(5, 'You can select up to 5 roles.'),
  slotsNeeded: z.coerce
    .number()
    .int()
    .min(1, 'Need at least 1 teammate.')
    .max(4, 'Maximum 4 teammate slots allowed.'),
  playstyle: z.enum(PLAYSTYLES).optional().default('Competitive'),
  hasMicRequired: z.boolean().optional().default(true),
  languages: z
    .array(z.enum(LANGUAGES))
    .min(1, 'Select at least 1 language.')
    .max(5, 'Select up to 5 languages.')
    .optional()
    .default(['English']),
  durationHours: z.coerce
    .number()
    .int()
    .refine((val) => [1, 2, 4, 8].includes(val), {
      message: 'Duration must be 1, 2, 4, or 8 hours.',
    })
    .optional()
    .default(2),
  partyCode: z
    .string()
    .trim()
    .max(20, 'Party code must be at most 20 characters.')
    .transform((val) => val.toUpperCase())
    .optional()
    .default(''),
};

export const createPostSchema = z.object({
  body: z
    .object(basePostBody)
    .refine((data) => getRankTier(data.minRank) <= getRankTier(data.maxRank), {
      message: 'Minimum rank cannot be higher than maximum rank.',
      path: ['maxRank'],
    }),
});

export const updatePostSchema = z.object({
  params: z.object({
    postId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid post ID.'),
  }),
  body: z
    .object({
      title: basePostBody.title.optional(),
      note: z.string().trim().max(300, 'Note must be at most 300 characters.').optional(),
      server: basePostBody.server.optional(),
      mode: basePostBody.mode.optional(),
      minRank: basePostBody.minRank.optional(),
      maxRank: basePostBody.maxRank.optional(),
      rolesNeeded: basePostBody.rolesNeeded.optional(),
      slotsNeeded: basePostBody.slotsNeeded.optional(),
      playstyle: z.enum(PLAYSTYLES).optional(),
      hasMicRequired: z.boolean().optional(),
      languages: basePostBody.languages.optional(),
      durationHours: z.coerce
        .number()
        .int()
        .refine((val) => [1, 2, 4, 8].includes(val), {
          message: 'Duration must be 1, 2, 4, or 8 hours.',
        })
        .optional(),
      status: z.enum(['open', 'closed']).optional(),
      partyCode: z
        .string()
        .trim()
        .max(20, 'Party code must be at most 20 characters.')
        .transform((val) => val.toUpperCase())
        .optional(),
    })
    .refine(
      (data) => {
        if (data.minRank && data.maxRank) {
          return getRankTier(data.minRank) <= getRankTier(data.maxRank);
        }
        return true;
      },
      {
        message: 'Minimum rank cannot be higher than maximum rank.',
        path: ['maxRank'],
      }
    ),
});

export const postIdParamSchema = z.object({
  params: z.object({
    postId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid post ID.'),
  }),
});

export const listPostsQuerySchema = z.object({
  query: z.object({
    server: z.enum(SERVERS).optional(),
    mode: z.enum(GAME_MODES).optional(),
    role: z.enum(ROLES).optional(),
    rank: z.enum(RANKS).optional(),
    language: z.enum(LANGUAGES).optional(),
    micRequired: z.enum(['true', 'false']).optional(),
    mine: z.enum(['true', 'false']).optional(),
    q: z.string().trim().max(80).optional(),
    limit: z.coerce.number().int().min(1).max(50).optional().default(30),
  }),
});
