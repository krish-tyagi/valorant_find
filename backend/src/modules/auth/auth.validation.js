import { z } from 'zod';

export const signupSchema = z.object({
  body: z.object({
    username: z
      .string({ error: 'Username is required.' })
      .trim()
      .min(3, 'Username must be at least 3 characters.')
      .max(24, 'Username must be at most 24 characters.')
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        'Username may only contain letters, numbers, underscores, and hyphens.'
      ),
    email: z
      .string({ error: 'Email is required.' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address.'),
    password: z
      .string({ error: 'Password is required.' })
      .min(8, 'Password must be at least 8 characters.')
      .max(72, 'Password must be at most 72 characters.'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string({ error: 'Email is required.' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address.'),
    password: z
      .string({ error: 'Password is required.' })
      .min(1, 'Password is required.'),
  }),
});
