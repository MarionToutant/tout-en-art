import { useCallback } from 'react';
import type { FloatingFieldItem } from '../types/floatingField';

interface IFloatingNodeProps {
  readonly item: FloatingFieldItem;
  readonly registerElement: (id: string, element: HTMLDivElement | null) => void;
}

export default function FloatingNode({ item, registerElement }: IFloatingNodeProps) {
  const setElement = useCallback((element: HTMLDivElement | null) => {
    registerElement(item.id, element);
  }, [item.id, registerElement]);

  return (
    <div
      ref={setElement}
      className={`floating-node floating-node--${item.kind}`}
      data-floating-id={item.id}
      role={item.role}
    >
      {item.content}
    </div>
  );
}
