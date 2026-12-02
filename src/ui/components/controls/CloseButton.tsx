import { ui } from '../../../strings/en';
import { IconButton } from './IconButton';

/** The × in a dialog's or notice's corner. */
export function CloseButton({ onClick, label = ui.close, size = 'md' }: { onClick: () => void; label?: string; size?: 'sm' | 'md' }) {
  return <IconButton label={label} size={size} onClick={onClick} className="text-muted hover:text-ink">×</IconButton>;
}
