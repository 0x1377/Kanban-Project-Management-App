import { useState } from "react"

export default function AddCardForm({ listId, onCardCreated }: any) {
  const [title, setTitle] = useState("")

  async function createCard() {
    if (!title) return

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
        className="border p-2 w-full mb-2 rounded"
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
