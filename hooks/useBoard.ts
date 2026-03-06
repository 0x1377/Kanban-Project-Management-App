"use client"

import { useEffect, useState } from "react"
import { arrayMove } from "@dnd-kit/sortable"

interface Card {
  id: string
  title: string
}

interface List {
  id: string
  title: string
  cards: Card[]
}

interface Board {
  id: string
  title: string
  lists: List[]
}

export function useBoard(boardId: string) {
  const [board, setBoard] = useState<Board | null>(null)
  const [selectedCard, setSelectedCard] = useState<any>(null)

  async function refreshBoard() {
    const res = await fetch("/api/boards")
    const data = await res.json()
    const found = data.find((b: Board) => b.id === boardId)
    setBoard(found)
  }

  useEffect(() => {
    refreshBoard()
  }, [boardId])

  async function createList(title: string) {
    if (!title) return

    await fetch("/api/list", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        boardId,
      }),
    })

    refreshBoard()
  }

  async function handleDragEnd(event: any) {
    if (!board) return

    const { active, over } = event
    if (!over || active.id === over.id) return

    const list = board.lists.find((l) =>
      l.cards.some((c) => c.id === active.id)
    )

    if (!list) return

    const oldIndex = list.cards.findIndex((c) => c.id === active.id)
    const newIndex = list.cards.findIndex((c) => c.id === over.id)

    const newCards = arrayMove(list.cards, oldIndex, newIndex)

    const updatedLists = board.lists.map((l) =>
      l.id === list.id ? { ...l, cards: newCards } : l
    )

    setBoard({
      ...board,
      lists: updatedLists,
    })

    await fetch(`/api/cards/${active.id}/reorder`, {
      method: "PATCH",
      headers: { "Content-Type": "application.json" },
      body: JSON.stringify({
        overId: over.id,
      }),
    })

    refreshBoard()
  }

  return {
    board,
    setBoard,
    selectedCard,
    setSelectedCard,
    refreshBoard,
    createList,
    handleDragEnd,
  }
}
