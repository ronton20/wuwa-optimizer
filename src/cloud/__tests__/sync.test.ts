import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { startSync } from '../sync';
import type { CloudBackend, CloudUser } from '../backend';
import { useBuilds, defaultBuild } from '../../state/buildStore';
import { snapshot } from '../../state/snapshot';

const user: CloudUser = { id: 'u1', email: 'a@b.c', name: null, avatar: null };

function fake(remote: unknown | null) {
  let cb: (u: CloudUser | null) => void = () => {};
  const b = {
    saved: [] as unknown[],
    onUser: (f: typeof cb) => { cb = f; return () => {}; },
    signIn: async () => {}, signOut: async () => {},
    load: async () => remote,
    save: async (d: unknown) => { b.saved.push(d); },
    login: async (u: CloudUser | null = user) => { await cb(u); },
  };
  return b satisfies CloudBackend & object;
}

describe('cloud sync', () => {
  beforeEach(() => { vi.useFakeTimers(); useBuilds.getState().importAll({}); });
  afterEach(() => vi.useRealTimers());

  it('uploads this browser\'s data to an empty account, then saves edits a moment later', async () => {
    useBuilds.getState().importAll({ builds: { 1108: defaultBuild(1108) } });
    const b = fake(null);
    const stop = startSync(b, () => { throw new Error('should not ask'); });
    await b.login();
    expect(b.saved).toHaveLength(1);
    useBuilds.getState().update(1205, (x) => x);
    await vi.advanceTimersByTimeAsync(2500);
    expect(b.saved).toHaveLength(2);
    expect(Object.keys((b.saved[1] as ReturnType<typeof snapshot>).builds)).toContain('1205');
    stop();
  });

  it('loads the account\'s data into an empty browser without asking, and doesn\'t echo it back', async () => {
    useBuilds.getState().importAll({ builds: { 1108: defaultBuild(1108) } });
    const remote = snapshot();
    useBuilds.getState().importAll({});
    const b = fake(remote);
    const stop = startSync(b, () => { throw new Error('should not ask'); });
    await b.login();
    expect(Object.keys(useBuilds.getState().builds)).toEqual(['1108']);
    await vi.advanceTimersByTimeAsync(2500);
    expect(b.saved).toHaveLength(0);
    stop();
  });

  it('merges different Resonators from both sides without asking, and saves the result to the account', async () => {
    const remote = { ...snapshot(), builds: { 1205: defaultBuild(1205) } };
    useBuilds.getState().importAll({ builds: { 1108: defaultBuild(1108) } });
    const b = fake(remote);
    const stop = startSync(b, () => { throw new Error('should not ask'); });
    await b.login();
    expect(Object.keys(useBuilds.getState().builds).sort()).toEqual(['1108', '1205']);
    expect(Object.keys((b.saved[0] as ReturnType<typeof snapshot>).builds).sort()).toEqual(['1108', '1205']);
    stop();
  });

  it('asks about a build both sides have differently, and keeps the side picked', async () => {
    const remote = { ...snapshot(), builds: { 1108: { ...defaultBuild(1108), sequence: 6 } } };
    useBuilds.getState().importAll({ builds: { 1108: defaultBuild(1108) } });
    const b = fake(remote);
    const resolve = vi.fn(async (c: { key: string }[]) => Object.fromEntries(c.map((x) => [x.key, 'cloud' as const])));
    const stop = startSync(b, resolve);
    await b.login();
    expect(resolve.mock.calls[0][0].map((c) => c.key)).toEqual(['build:1108']);
    expect(useBuilds.getState().builds[1108].sequence).toBe(6);
    await vi.advanceTimersByTimeAsync(2500);
    expect(b.saved).toHaveLength(0); // the account already had exactly this
    stop();
  });

  it('saves nothing while signed out', async () => {
    const b = fake(null);
    const stop = startSync(b);
    useBuilds.getState().update(1108, (x) => x);
    await vi.advanceTimersByTimeAsync(2500);
    expect(b.saved).toHaveLength(0);
    stop();
  });
});
