import { createClient, type User } from '@supabase/supabase-js';
import type { CloudBackend, CloudUser } from './backend';

const TABLE = 'saves'; // supabase/schema.sql

// Google Identity Services (https://accounts.google.com/gsi/client): only what's used here
declare const google: { accounts: { id: {
  initialize(o: { client_id: string; nonce: string; callback: (r: { credential: string }) => void }): void;
  renderButton(el: HTMLElement, o: Record<string, string | number>): void;
} } };

let gisScript: Promise<void> | null = null;
const loadGis = () => (gisScript ??= new Promise<void>((resolve, reject) => {
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client?hl=en'; // English from the first paint
  s.async = true;
  s.onload = () => resolve();
  s.onerror = () => { gisScript = null; reject(new Error('Google sign-in could not load')); };
  document.head.append(s);
}));

/** A fresh random nonce and its SHA-256 (hex): Google signs the hash into the token, Supabase checks it against the raw one. */
async function makeNonce() {
  const raw = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  return { raw, hashed: [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('') };
}

const toUser = (u: User | undefined): CloudUser | null =>
  u ? { id: u.id, email: u.email ?? null, name: u.user_metadata?.full_name ?? null, avatar: u.user_metadata?.avatar_url ?? u.user_metadata?.picture ?? null } : null;

export function supabaseBackend(url: string, key: string, googleClientId?: string): CloudBackend {
  // PKCE puts ?code= in the query, so the sign-in return doesn't clash with the #/ routes
  const sb = createClient(url, key, { auth: { flowType: 'pkce' } });
  const userId = async () => {
    const id = (await sb.auth.getSession()).data.session?.user.id;
    if (!id) throw new Error('Not signed in');
    return id;
  };
  return {
    onUser(cb) {
      // Supabase: don't call other auth methods inside this callback (deadlock), so hand it off
      const { data } = sb.auth.onAuthStateChange((_event, session) => setTimeout(() => cb(toUser(session?.user)), 0));
      return () => data.subscription.unsubscribe();
    },
    async signIn() {
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
      if (error) throw error;
    },
    // Google's button on this site, then its ID token to Supabase: no redirect through the Supabase address
    renderSignInButton: googleClientId ? (el, onError) => {
      (async () => {
        await loadGis();
        const nonce = await makeNonce(); // one per button, so a token can't be replayed
        google.accounts.id.initialize({
          client_id: googleClientId,
          nonce: nonce.hashed,
          callback: async ({ credential }) => {
            const { error } = await sb.auth.signInWithIdToken({ provider: 'google', token: credential, nonce: nonce.raw });
            if (error) onError(error.message);
          },
        });
        google.accounts.id.renderButton(el, { theme: 'filled_black', shape: 'pill', size: 'large', text: 'signin_with', logo_alignment: 'left', width: 236, locale: 'en' });
      })().catch((e) => onError(e instanceof Error ? e.message : String(e)));
    } : undefined,
    async signOut() {
      const { error } = await sb.auth.signOut();
      if (error) throw error;
    },
    async load() {
      const { data, error } = await sb.from(TABLE).select('data').eq('user_id', await userId()).maybeSingle();
      if (error) throw error;
      return data?.data ?? null;
    },
    async save(data) {
      const { error } = await sb.from(TABLE).upsert({ user_id: await userId(), data, updated_at: new Date().toISOString() });
      if (error) throw error;
    },
  };
}
