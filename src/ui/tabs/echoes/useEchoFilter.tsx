import { useId, useState } from 'react';
import type { Echo } from '../../../data/types';
import { ui } from '../../../strings/en';
import { img } from '../../lib/theme';
import { IconSelect, Input, Tabs } from '../../components';
import { SETS_BY_NAME } from './echoUi';

const COSTS = [0, 1, 3, 4] as const;

/** Cost tabs, search and set filter, shared by your echoes and the catalogue. */
export function useEchoFilter() {
  const [q, setQ] = useState('');
  const [cost, setCost] = useState<0 | 1 | 3 | 4>(0);
  const [setId, setSetId] = useState(0);
  const tabsId = useId();
  const keep = (e: Echo, set?: number) => (!cost || e.cost === cost) && (!setId || (set !== undefined ? set === setId : e.sets.includes(setId))) && e.name.toLowerCase().includes(q.toLowerCase());
  const bar = (
    <>
      <Tabs tabs={COSTS.map((k) => ({ key: k, label: k ? ui.costN(k) : ui.allFilter }))} value={cost} onChange={setCost} label={ui.cost} layoutId={tabsId}
        className="mb-2 border-b border-white/10" itemClassName="px-4 py-2 text-sm" />
      <div className="mb-3 flex flex-wrap gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ui.echoSearch} aria-label={ui.echoSearch} className="min-w-40 flex-1" />
        <IconSelect ariaLabel={ui.allSets} className="min-w-52" searchable value={String(setId)}
          options={[{ value: '0', label: ui.allSets }, ...SETS_BY_NAME.map((s) => ({ value: String(s.id), label: s.name, icon: img(`sonata:${s.id}`) }))]}
          onChange={(v) => setSetId(Number(v))} />
      </div>
    </>
  );
  return { keep, bar };
}
