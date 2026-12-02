/**
 * Supabase client configuration.
 * Copy this file into the frontend at: src/lib/supabaseClient.js
 *
 * Environment variables — set in TWO places:
 *
 * 1. Local development  →  create billiard-championship/.env.local
 *      VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
 *      VITE_SUPABASE_ANON_KEY=<your-publishable-anon-key>
 *
 * 2. Vercel production  →  Vercel Dashboard > Project > Settings > Environment Variables
 *      Name:   VITE_SUPABASE_URL          Value: https://<your-project-ref>.supabase.co
 *      Name:   VITE_SUPABASE_ANON_KEY     Value: <your-publishable-anon-key>
 *      (tick all three environments: Production, Preview, Development)
 *
 * Both values are in: Supabase Dashboard > Settings > API
 *
 * Why VITE_ prefix?
 *   Vite only exposes env vars that start with VITE_ to client-side code.
 *   Vercel injects all configured env vars into the build environment, so
 *   Vite picks them up automatically — no extra configuration needed.
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing Supabase env vars.\n' +
    '  Local: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local\n' +
    '  Vercel: add them in Project → Settings → Environment Variables'
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);
