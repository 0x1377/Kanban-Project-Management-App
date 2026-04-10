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
  //get the board data
  const [board, setBoard] = useState<Board | null>(null)
  //get selected card data
  const [selectedCard, setSelectedCard] = useState<any>(null)

  async function refreshBoard() {
    //fetch all board from api
    const res = await fetch("/api/boards")
    //parse JSON response
    const data = await res.json()
    //find THIS board by ID
    const found = data.find((b: Board) => b.id === boardId)
    //store in state
    setBoard(found)
  }

  useEffect(() => {
    refreshBoard()
  }, [boardId])

  async function createList(title: string) {
    //guard: skip if title is empty
    if (!title) return

    await fetch("/api/lists", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      //send title and boardID to to API
      body: JSON.stringify({
        title,
        boardId,
      }),
    })
    //refetch board to show new list
    refreshBoard()
  }

  async function handleDragEnd(event: any) {
    if (!board) return
    //active = dragged card, over = drop target
    const { active, over } = event
    //drop nowhere = do nothing
    if (!over) return

    //which list owns the dragged card
    const sourceList = board.lists.find((l) =>
      l.cards.some((c) => c.id === active.id)
    )

    //dropped on a card || dropped on a list
    const targetList =
      board.lists.find((l) => l.cards.some((c) => c.id === over.id)) ||
      board.lists.find((l) => l.id === over.id)

    if (!sourceList || !targetList) return

    const sourceIndex = sourceList.cards.findIndex((c) => c.id === active.id)
    const targetIndex = targetList.cards.findIndex((c) => c.id === over.id)

    const movingCard = sourceList.cards[sourceIndex]

    // Case 1: reorder inside same list
    if (sourceList.id === targetList.id) {
      const reorderedCards = arrayMove(
        sourceList.cards,
        sourceIndex,
        targetIndex
      )

      const updatedList = board.lists.map((list) =>
        list.id === sourceList.id ? { ...list, cards: reorderedCards } : list
      )

      setBoard({
        ...board,
        lists: updatedList,
      })

      await fetch(`/api/cards/${active.id}/reorder`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          overId: over.id,
        }),
      })

      return
    }

    //Case 2: Move between Lists
    const newSourceCards = [...sourceList.cards]
    //remove card from source list
    newSourceCards.splice(sourceIndex, 1)

    const newTargetCards = [...targetList.cards]

    const insertIndex = targetIndex >= 0 ? targetIndex : newTargetCards.length
    //insert card into target list
    newTargetCards.splice(insertIndex, 0, movingCard)

    const updatedList = board.lists.map((list) => {
      if (list.id === sourceList.id) {
        return { ...list, cards: newSourceCards }
      }

      return list
    })

    setBoard({
      ...board,
      lists: updatedList,
    })

    await fetch(`/api/cards/${active.id}/move`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listId: targetList.id,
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
