import useFloatingField from '../hooks/useFloatingField';
import type { FloatingFieldItem } from '../types/floatingField';
import FloatingNode from './FloatingNode';

export type { FloatingFieldItem } from '../types/floatingField';

interface IFloatingFieldProps {
  readonly items: readonly FloatingFieldItem[];
  readonly ariaLabel: string;
  readonly isMotionReduced: boolean;
  readonly className?: string;
  readonly role?: 'list' | 'region';
  readonly onBackgroundClick?: () => void;
}

export default function FloatingField({
  items,
  ariaLabel,
  isMotionReduced,
  className = '',
  role = 'region',
  onBackgroundClick,
}: IFloatingFieldProps) {
  const { fieldRef, registerElement } = useFloatingField({ items, isMotionReduced });

  return (
    <div
      ref={fieldRef}
      className={`floating-field ${className}`.trim()}
      role={role}
      aria-label={ariaLabel}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onBackgroundClick?.();
        }
      }}
    >
      {items.map((item) => (
        <FloatingNode key={item.id} item={item} registerElement={registerElement} />
      ))}
    </div>
  );
}
