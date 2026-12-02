/** Rarity stars. */
export function Stars({ n, className = 'text-gold' }: { n: number; className?: string }) {
  return <span className={className} aria-label={`${n} stars`}>{'★'.repeat(n)}</span>;
}
