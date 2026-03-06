"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

export default function SortableCard({ card, onClick }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    cursor: isDragging ? "grabbing" : "grab",
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-gray-800 p-2 rounded shadow mb-2 flex items-center justify-between"
    >
      {/* Click Area */}
      <div onClick={() => onClick(card)} className="flex-1 cursor-pointer">
        {card.title}
      </div>

      {/* Drag Handle */}
      <div
        {...listeners}
        {...attributes}
        className="ml-2 cursor-grab text-gray-500 hover:text-white"
      >
        ☰
      </div>
    </div>
  )
}
