"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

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

  if (!board) return <div>Loading...</div>

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">
        {board.title}
      </h1>

      <div className="flex gap-6 items-start">
        {board.lists.map((list) => (
          <div
            key={list.id}
            className="bg-gray-500 p-4 rounded-lg w-64"
            >
              <h2 className="font-semibold mb-4">
                {list.title}
              </h2>

              {/* Existing Cards */}
              {list.cards.map(card => (
                <div
                  key={card.id}
                  onClick={() => setSelectedCard(card)}
                  className="bg-gray-800 p-2 rounded shadow mb-2 cursor-pointer hover:bg-gray-700"
                  >
                    {card.title}
                  </div>
              ))}

              {/* NEW: Add Card section */}
              <AddCardForm listId={list.id} onCardCreated={refreshBoard}/>
            </div>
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