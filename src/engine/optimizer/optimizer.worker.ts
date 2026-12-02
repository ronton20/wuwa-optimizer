/// <reference lib="webworker" />
// Runs the optimizer off the main thread so the page stays responsive (one worker per team member).
import data from '../../data/current';
import { optimize, teamValue, type OptimizeOptions } from './optimizer';
import type { Rotation } from '../rotation/sim';
import type { Build } from '../types';

self.onmessage = (e: MessageEvent<{ member: number; builds: Record<number, Build>; rotation: Rotation; opts: OptimizeOptions }>) => {
  const { member, builds, rotation, opts } = e.data;
  const result = optimize(builds[member], data, opts, teamValue(rotation, builds, data), (done, total) => self.postMessage({ type: 'progress', done, total }));
  self.postMessage({ type: 'done', result });
};
