import { createClient, type User } from '@supabase/supabase-js';
import type { CloudBackend, CloudUser } from './backend';

const TABLE = 'saves'; // supabase/schema.sql

const toUser = (u: User | undefined): CloudUser | null =>
  u ? { id: u.id, email: u.email ?? null, name: u.user_metadata?.full_name ?? null, avatar: u.user_metadata?.avatar_url ?? u.user_metadata?.picture ?? null } : null;

export function supabaseBackend(url: string, key: string): CloudBackend {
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
