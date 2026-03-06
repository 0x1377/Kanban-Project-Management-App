"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { DndContext } from "@dnd-kit/core"

import { useBoard } from "@/hooks/useBoard"

import ListColumn from "@/components/boards/ListColumn"
import CardModal from "@/components/boards/CardModal"

export default function BoardPage() {
  const params = useParams()
  const id = params.id as string

  const {
    board,
    selectedCard,
    setSelectedCard,
    createList,
    refreshBoard,
    handleDragEnd,
  } = useBoard(id)

  const [newListTitle, setNewListTitle] = useState("")

  if (!board) return <div>Loading...</div>

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">{board.title}</h1>

        <div className="flex gap-6 items-start">
          {board.lists.map((list) => (
            <ListColumn
              key={list.id}
              list={list}
              setSelectedCard={setSelectedCard}
              refreshBoard={refreshBoard}
            />
          ))}

          <div className="w-64">
            <input
              value={newListTitle}
              onChange={(e) => setNewListTitle(e.target.value)}
              placeholder="New list title"
              className="border p-2 w-full mb-2 rounded"
            />
            <button
              onClick={() => {
                createList(newListTitle)
                setNewListTitle("")
              }}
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
            onUpdated={refreshBoard}
          />
        )}
      </div>
    </DndContext>
  )
}
