import { z } from 'zod';
import {
  AGENTS,
  AVAILABILITY,
  GAME_MODES,
  LANGUAGES,
  PLAYSTYLES,
  RANKS,
  ROLES,
  SERVERS,
} from '../../constants/valorant.js';

const RIOT_ID_REGEX = /^.{3,16}#[a-zA-Z0-9]{3,5}$/;

function isValidTrackerUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.toLowerCase();
    return (
      parsed.protocol === 'https:' &&
      (host === 'tracker.gg' || host === 'www.tracker.gg') &&
      parsed.pathname.toLowerCase().startsWith('/valorant/profile/')
    );
  } catch {
    return false;
  }
}

export const upsertProfileSchema = z.object({
  body: z.object({
    riotId: z
      .string({ error: 'Riot ID is required.' })
      .trim()
      .regex(RIOT_ID_REGEX, 'Enter a valid Riot ID like TenZ#0505 (3–16 chars + #3–5 chars).'),
    trackerUrl: z
      .string()
      .trim()
      .max(300, 'Tracker.gg URL must be at most 300 characters.')
      .refine(
        isValidTrackerUrl,
        'Enter a valid Tracker.gg URL (e.g. https://tracker.gg/valorant/profile/riot/Name%23TAG/overview).'
      )
      .optional()
      .default(''),
    server: z.enum(SERVERS, { error: 'Please select a valid server region.' }),
    rank: z.enum(RANKS, { error: 'Please select a valid current rank.' }),
    peakRank: z
      .union([z.literal(''), z.enum(RANKS)])
      .optional()
      .default(''),
    primaryRole: z.enum(ROLES, { error: 'Please select a valid primary role.' }),
    secondaryRoles: z
      .array(z.enum(ROLES))
      .max(2, 'You can choose up to 2 secondary roles.')
      .optional()
      .default([]),
    mainAgents: z
      .array(z.enum(AGENTS))
      .min(1, 'Select at least 1 main agent.')
      .max(3, 'Select up to 3 main agents.'),
    playstyle: z.enum(PLAYSTYLES).optional().default('Competitive'),
    preferredModes: z
      .array(z.enum(GAME_MODES))
      .min(1, 'Select at least 1 preferred game mode.')
      .max(6)
      .optional()
      .default(['Competitive']),
    hasMic: z.boolean().optional().default(true),
    languages: z
      .array(z.enum(LANGUAGES))
      .min(1, 'Select at least 1 language.')
      .max(5, 'Select up to 5 languages.')
      .optional()
      .default(['English']),
    availability: z.array(z.enum(AVAILABILITY)).max(5).optional().default([]),
    lookingForParty: z.boolean().optional().default(true),
    bio: z
      .string()
      .trim()
      .max(280, 'Bio must be at most 280 characters.')
      .optional()
      .default(''),
  }),
});

export const userIdParamSchema = z.object({
  params: z.object({
    userId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID.'),
  }),
});
