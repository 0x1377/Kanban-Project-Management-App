import { prisma } from "@/lib/prisma"

export async function GET() {
  const board = await prisma.board.findFirst()

  if (!board) {
    return Response.json({ error: "No board found" })
  }

  const list = await prisma.list.create({
    data: {
      title: "To Do",
      boardId: board.id,
    },
  })

  return Response.json(list)
}
