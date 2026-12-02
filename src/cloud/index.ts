import type { CloudBackend } from './backend';
import { supabaseBackend } from './supabase';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
/** the Google OAuth client's ID (public); with it, sign-in uses Google's button on this site instead of a redirect */
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

/** The login + cloud-save service, or null when it isn't configured (local-only, e.g. dev without .env.local). */
export const cloud: CloudBackend | null = url && key ? supabaseBackend(url, key, googleClientId) : null;
export type { CloudBackend, CloudUser } from './backend';
