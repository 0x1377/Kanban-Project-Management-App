"use client"

import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import SortableCard from "./SortableCard"
import AddCardForm from "./AddCardForm"

export default function ListColumn({
  list,
  setSelectedCard,
  refreshBoard,
}: any) {
  const { setNodeRef } = useDroppable({
    id: list.id,
  })

  return (
    <div ref={setNodeRef} className="bg-gray-700 p-4 rounded-lg w-64">
      <h2 className="font-semibold mb-4">{list.title}</h2>

      <SortableContext
        items={list.cards.map((card: any) => card.id)}
        strategy={verticalListSortingStrategy}
      >
        {list.cards.map((card: any) => (
          <SortableCard key={card.id} card={card} onClick={setSelectedCard} />
        ))}
      </SortableContext>

      <AddCardForm listId={list.id} onCardCreated={refreshBoard} />
    </div>
  )
}
