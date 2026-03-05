"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

export default function Home() {
  const [boards, setBoards] = useState<any[]>([])

  useEffect(() => {
    fetch("/api/boards")
      .then(res => res.json())
      .then(data => setBoards(data))
  }, [])

  return (
    <div className="p-6">
      <h1 className="text-3xl  font-bold mb-6">
        My Boards
      </h1>

      <div className="grid gap-4">
        {boards.map(board => (
          <Link
            href={`/boards/${board.id}`}
            key={board.id}
            className="p-4 bg-gray-800 shadow rounded-lg block"
          >
            {board.title}
          </Link>
        ))}
      </div>
    </div>
  )
}