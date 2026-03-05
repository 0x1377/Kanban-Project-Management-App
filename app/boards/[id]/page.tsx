"use client"

import React, { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { DndContext } from "@dnd-kit/core"
import { useDroppable } from "@dnd-kit/core"
import { useDraggable } from "@dnd-kit/core"

interface Board {
  id: string
  title: string
  lists: {
    id: string
    title: string
    cards: {
      id: string
      title: string
    }[]
  }[]
}


export default function BoardPage() {
  const params = useParams()
  const id = params.id as string
  const [selectedCard, setSelectedCard] = useState<any>(null)

  const [board, setBoard] = useState<Board | null>(null)
  const [newListTitle, setNewListTitle] = useState("")


  useEffect(() => {
    fetch(`/api/boards`)
    .then(res => res.json())
    .then(data => {
      const found = data.find((b: Board) => b.id === id)
      setBoard(found)
    })
  }, [id])

  async function refreshBoard() {
    const res = await fetch("/api/boards")
    const data = await res.json()
    const updated = data.find((b: Board) => b.id === id)
    setBoard(updated)
  }

  async function createList() {
    if(!newListTitle) return

    await fetch("/api/lists", {
      method: "POST",
      headers: { "content-Type": "application/json" },
      body: JSON.stringify({
        title: newListTitle,
        boardId: id,
      }),
    })

    setNewListTitle("")

    // refresh board 
    const res = await fetch("/api/boards")
    const data = await res.json()
    const updated = data.find((b: Board) => b.id === id)
    setBoard(updated)
  }

  async function handleDragEnd(event: any) {
    const { active, over } = event

    if (!over) return

    const cardId = active.id
    const newListId = over.id

    if (cardId == newListId) return
    await fetch(`/api/cards/${cardId}/move`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listId: newListId,
      }),
    })

    refreshBoard()
  }

  if (!board) return <div>Loading...</div>

  return (
    <DndContext
    onDragEnd={handleDragEnd}>
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">
        {board.title}
      </h1>

      <div className="flex gap-6 items-start">
        {board.lists.map((list) => (
          <DroppableList key={list.id} list={list}>
              <h2 className="font-semibold mb-4">
                {list.title}
              </h2>

              {/* Existing Cards */}
              {list.cards.map(card => (
                <DraggableCard 
                  key={card.id} 
                  card={card}
                  onClick={setSelectedCard}
                />
                
              ))}

              {/* NEW: Add Card section */}
              <AddCardForm listId={list.id} onCardCreated={refreshBoard}/>
            </DroppableList>
        ))}

        <div className="w-64">
          <input
            value={newListTitle}
            onChange={(e) => setNewListTitle(e.target.value)}
            placeholder="New list title"
            className="border p-2 w-full mb-2"
          />
          <button
            onClick={createList}
            className="bg-blue-500 text-white px-4 py-2 rounded w-full"
          >
            Add List
          </button>
        </div>
      </div>

      {selectedCard && (
        <CardModal
          card={selectedCard}
          onClose={() => setSelectedCard(null)}
          onUpdated={refreshBoard}/>
      )}
    </div>
    </DndContext>
  )
}

function AddCardForm({
  listId,
  onCardCreated,
}: {
  listId: string
  onCardCreated: () => void
}) {
  const [title, setTitle] = useState("")

  async function createCard() {
    if(!title) return

    await fetch("/api/cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        listId,
      }),
    })

    setTitle("")
    onCardCreated()
  }

  return (
    <div className="mt-4">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="New Card"
        className="border p-2 w-full mb-2"
      />
      <button
        onClick={createCard}
        className="bg-green-500 text-white px-3 py-1 rounded w-full"
        >
          Add Card
        </button>
    </div>
  )
}

function CardModal({
  card,
  onClose,
  onUpdated,
}: {
  card: any
  onClose: () => void
  onUpdated: () => void
}) {
  const [description, setDescription] = useState(card.description || "")

  async function save() {
    await fetch(`/api/cards/${card.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
    })

    onUpdated()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-gray-800 p-6 rounded w-96">
        <h2 className="text-xl font-bold mb-4">{card.title}</h2>

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border p-2 mb-4"
          rows={4}
          placeholder="Add description..."
        />

        <div className="flex justify-end gap-2">
          <button 
          onClick={onClose}
          className="px-3 py-1 border rounded"
            >
              Cancel
            </button>

            <button 
            onClick={save}
            className="px-3 py-1 bg-blue-500 text-white rounded"
              >
                Save
            </button>
        </div>
      </div>
    </div>
  )
}

function DroppableList({ list, children }: any) {
  const {setNodeRef } = useDroppable({
    id: list.id,
  })

  return(
    <div 
      ref={setNodeRef}
      className="bg-gray-700 p-4 rounded-lg w-64"
    >
      {children}
    </div>
  )
}

function DraggableCard({ card, onClick }: any ) {
  const {attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: card.id,
  })

  const style: React.CSSProperties = {
    transform: transform
      ? `translate(${transform.x}px, ${transform.y}px)`
      : undefined,
      cursor: isDragging ? "grabbing" : "grab",
  }
 
  
  
  return (
    <div 
      ref={setNodeRef}
      style={style}
      className="bg-gray-800 p-2 rounded shadow mb-2 flex items-center justify-between"
    >
      {/* Click Area */}
      <div 
        onClick={() => onClick(card)}
        className="flex-1 cursor pointer"
      >
        {card.title}
      </div>
      
      {/* Drag Handle */}
      <div 
        {...listeners} 
        {...attributes}
        className="ml-2 cursor-grab text-gray-500 hover:text-white">
          ☰
        </div>

    </div>
  )
}