import { useCallback, useMemo, useState } from "react";
import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";

interface SortableListOptions<T> {
  items: T[];
  getId: (item: T) => string;
  onReorder: (items: T[], draggedId: string) => void;
}

export function useSortableList<T>({ items, getId, onReorder }: SortableListOptions<T>) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const itemIds = useMemo(() => items.map(getId), [getId, items]);

  const startDrag = useCallback((event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  }, []);

  const endDrag = useCallback((event: DragEndEvent) => {
    const draggedId = String(event.active.id);
    const overId = event.over ? String(event.over.id) : null;
    if (overId && draggedId !== overId) {
      const from = itemIds.indexOf(draggedId);
      const to = itemIds.indexOf(overId);
      if (from >= 0 && to >= 0) onReorder(arrayMove(items, from, to), draggedId);
    }
    setActiveId(null);
  }, [itemIds, items, onReorder]);

  const cancelDrag = useCallback(() => {
    setActiveId(null);
  }, []);

  return { activeId, itemIds, startDrag, endDrag, cancelDrag };
}
