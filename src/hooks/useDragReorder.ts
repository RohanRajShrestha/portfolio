import { useState, useRef, useCallback } from 'react'

/**
 * Reusable hook for HTML5 drag-and-drop list reordering + discard.
 * Returns the current ordered items + event handlers to spread on each draggable element,
 * plus discard-zone handlers and an isDragging flag.
 */
export function useDragReorder<T>(initialItems: T[]) {
  const [items, setItems] = useState<T[]>(initialItems)
  const [isDragging, setIsDragging] = useState(false)
  const [discardedIndex, setDiscardedIndex] = useState<number | null>(null)
  const dragIndex = useRef<number | null>(null)
  const overIndex = useRef<number | null>(null)
  const prevInitialRef = useRef(initialItems)

  // Only sync when the source data itself changes (e.g. hot-reload), not from our own discards
  if (prevInitialRef.current !== initialItems) {
    prevInitialRef.current = initialItems
    setItems(initialItems)
  }

  const handleDragStart = useCallback((index: number) => {
    dragIndex.current = index
    setIsDragging(true)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault()
    overIndex.current = index
  }, [])

  const handleDrop = useCallback(() => {
    if (dragIndex.current === null || overIndex.current === null) return
    if (dragIndex.current === overIndex.current) return

    setItems((prev) => {
      const next = [...prev]
      const [moved] = next.splice(dragIndex.current!, 1)
      next.splice(overIndex.current!, 0, moved)
      return next
    })

    dragIndex.current = null
    overIndex.current = null
  }, [])

  const handleDragEnd = useCallback(() => {
    dragIndex.current = null
    overIndex.current = null
    setIsDragging(false)
  }, [])

  // ─── Discard zone handlers ───
  const handleDiscardOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const handleDiscardDrop = useCallback(() => {
    if (dragIndex.current === null) return
    const idx = dragIndex.current
    // Trigger exit animation, then remove after delay
    setDiscardedIndex(idx)
    setTimeout(() => {
      setItems((prev) => {
        const next = [...prev]
        next.splice(idx, 1)
        return next
      })
      setDiscardedIndex(null)
    }, 400)
    dragIndex.current = null
    overIndex.current = null
    setIsDragging(false)
  }, [])

  const resetItems = useCallback(() => {
    setItems(initialItems)
  }, [initialItems])

  return {
    items,
    isDragging,
    discardedIndex,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
    handleDiscardOver,
    handleDiscardDrop,
    resetItems,
  }
}
