import { useRef, useState } from 'react';
import type { EchoScore } from '../../../engine';
import { motion } from 'motion/react';
import data from '../../../data/current';
import type { Echo } from '../../../data/types';
import { STAT_LABEL, ui } from '../../../strings/en';
import { Button, Modal, PlusMinus } from '../../components';
import { echoById, type Item } from './echoUi';
import { EchoTile } from './EchoTile';
import { useEchoFilter } from './useEchoFilter';

/** Your echoes: the spare ones (bank) and the ones other builds wear. "+" adds one from the game's catalogue. */
export function EchoList({ items, picked, onPick, onAdd, nameOf, scoreOf, onShots, status }: {
  items: Item[]; picked: string | null; onPick: (key: string) => void; onAdd: (e: Echo) => void; nameOf: (id: number) => string;
  scoreOf: (key: string) => EchoScore | null; onShots: (files: File[]) => void; status: string | null;
}) {
  const file = useRef<HTMLInputElement>(null);
  const { keep, bar } = useEchoFilter();
  const [adding, setAdding] = useState(false);
  const list = items.filter((x) => { const e = echoById(x.piece.echoId); return e && keep(e, x.piece.setId); });

  return (
    <div className="flex min-w-0 flex-col xl:col-start-2 xl:row-start-1 xl:min-h-0">
      {bar}
      <ul className="grid max-h-[35rem] content-start grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] xl:max-h-none xl:min-h-0 xl:flex-1 gap-2 overflow-y-auto pr-1 scroll-thin">
        <li>
          <button onClick={() => setAdding(true)} aria-label={ui.addEcho} title={ui.addEcho}
            className="flex aspect-square w-full items-center justify-center rounded-lg border-2 border-dashed border-white/20 text-3xl text-muted transition hover:border-gold hover:text-gold"><PlusMinus /></button>
        </li>
        {list.map((x) => {
          const e = echoById(x.piece.echoId)!;
          const title = `${e.name} · ${STAT_LABEL[x.piece.main.stat]}${x.owner !== undefined ? ` · ${ui.equippedBy(nameOf(x.owner))}` : ''}`;
          return (
            <motion.li key={x.key} layout>
              <EchoTile echo={e} sets={[x.piece.setId]} owner={x.owner} title={title} selected={x.key === picked} onClick={() => onPick(x.key)} dragKey={x.key} score={scoreOf(x.key)} />
            </motion.li>
          );
        })}
      </ul>
      {status && <p role="status" className="mt-2 text-sm text-muted">{status}</p>}
      {!items.length && <p className="mt-2 text-sm text-muted">{ui.bankEmpty}</p>}
      <Modal open={adding} onClose={() => setAdding(false)} title={ui.addEcho} wide>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Button onClick={() => file.current?.click()}>{ui.echoFromShot}</Button>
          <span className="text-sm text-muted">{ui.echoShotHint}</span>
          <input ref={file} type="file" accept="image/*" multiple hidden
            onChange={(e) => { const fs = [...(e.target.files ?? [])]; e.target.value = ''; if (fs.length) { setAdding(false); onShots(fs); } }} />
        </div>
        <Catalogue onPick={(e) => { onAdd(e); setAdding(false); }} />
      </Modal>
    </div>
  );
}

/** Every echo in the game: picking one adds a new copy to the bank, to fill in by hand. */
function Catalogue({ onPick }: { onPick: (e: Echo) => void }) {
  const { keep, bar } = useEchoFilter();
  const list = data.echoes.filter((e) => e.sets.length && keep(e));
  return (
    <div>
      <p className="mb-3 text-sm text-muted">{ui.addEchoHint}</p>
      {bar}
      <ul className="grid max-h-[60vh] grid-cols-4 gap-2 overflow-y-auto pr-1 scroll-thin sm:grid-cols-6 lg:grid-cols-8">
        {list.map((e) => <li key={e.id}><EchoTile echo={e} sets={e.sets} title={e.name} onClick={() => onPick(e)} /></li>)}
      </ul>
    </div>
  );
}
