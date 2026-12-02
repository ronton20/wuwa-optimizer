import { motion } from 'motion/react';
import type { Skill } from '../../../data/types';
import { img } from '../../lib/theme';

/** a skill's diamond at the foot of its column */
export function SkillDiamond({ skill, big, selected, onClick, label }: { skill: Skill; big: boolean; selected: boolean; onClick: () => void; label: string }) {
  return (
    <motion.button onClick={onClick} aria-pressed={selected} title={skill.name}
      whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }} transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      className="group z-10 flex items-center justify-center">
      <span className={`relative flex rotate-45 items-center justify-center border-2 transition-[background-color,border-color,box-shadow] duration-300 ${big ? 'h-12 w-12 sm:h-[4.5rem] sm:w-[4.5rem]' : 'h-10 w-10 sm:h-14 sm:w-14'} ${selected
        ? 'border-[var(--accent)] bg-[var(--accent)] shadow-[0_0_22px_var(--accent)]'
        : 'border-white bg-white shadow-[0_0_0_transparent] group-hover:shadow-[0_0_16px_rgba(255,255,255,0.55)]'}`}>
        {img(`skill:${skill.id}`)
          ? <img src={img(`skill:${skill.id}`)} alt="" className={`-rotate-45 object-contain transition duration-300 ${big ? 'h-9 w-9 sm:h-12 sm:w-12' : 'h-7 w-7 sm:h-10 sm:w-10'} ${selected ? '' : 'brightness-0 opacity-75'}`} />
          : <span className={`-rotate-45 font-display text-lg ${selected ? 'text-white' : 'text-night-900'}`}>{label[0]}</span>}
      </span>
    </motion.button>
  );
}
