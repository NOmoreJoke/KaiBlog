import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  SITE_NAME: z.string().min(1).default('KaiBlog'),
  SITE_URL: z.string().url().default('http://localhost:3000'),
  SUPABASE_URL: optionalUrl(),
  SUPABASE_ANON_KEY: optionalSecret(),
  SUPABASE_SERVICE_ROLE_KEY: optionalSecret(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  throw new Error('Environment validation failed');
}

export const env = parsed.data;
export type Env = typeof env;

export interface SupabaseAdminConfig {
  url: string;
  serviceRoleKey: string;
}

export function getSupabaseAdminConfig(value: Env = env): SupabaseAdminConfig {
  if (!value.SUPABASE_URL || !value.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required');
  }
  return {
    url: value.SUPABASE_URL,
    serviceRoleKey: value.SUPABASE_SERVICE_ROLE_KEY,
  };
}

function optionalUrl(): z.ZodEffects<
  z.ZodOptional<z.ZodString>,
  string | undefined,
  unknown
> {
  return z.preprocess(emptyToUndefined, z.string().url().optional());
}

function optionalSecret(): z.ZodEffects<
  z.ZodOptional<z.ZodString>,
  string | undefined,
  unknown
> {
  return z.preprocess(emptyToUndefined, z.string().min(1).optional());
}

function emptyToUndefined(value: unknown): unknown {
  return value === '' ? undefined : value;
}
