/**
 * What the app needs from a login + cloud-save service. Swap providers by writing another
 * implementation of this (like supabase.ts) and picking it in index.ts; nothing else changes.
 */
export interface CloudUser { id: string; email: string | null; name: string | null; /** profile picture URL */ avatar: string | null }

export interface CloudBackend {
  /** Calls back with the signed-in user (or null) now and on every change; returns unsubscribe. */
  onUser(cb: (user: CloudUser | null) => void): () => void;
  /** Starts the Google sign-in (may leave the page and come back). */
  signIn(): Promise<void>;
  /** When set: draws Google's own sign-in button into `el` instead (its popup names this site, not the backend's
   *  address). Sign-in errors go to `onError`. */
  renderSignInButton?(el: HTMLElement, onError: (message: string) => void): void;
  signOut(): Promise<void>;
  /** The signed-in user's saved data, or null if they have none yet. */
  load(): Promise<unknown | null>;
  /** Replace the signed-in user's saved data. */
  save(data: unknown): Promise<void>;
}
