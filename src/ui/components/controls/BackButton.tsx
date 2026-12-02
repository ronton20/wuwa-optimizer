import { ui } from '../../../strings/en';
import { Button } from './Button';

/** "← Back" at the start of a screen's header. */
export function BackButton({ onClick }: { onClick: () => void }) {
  return <Button onClick={onClick} className="text-muted hover:text-ink">← {ui.back}</Button>;
}
