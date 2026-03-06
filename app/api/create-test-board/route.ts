import { prisma } from "@/lib/prisma"

export async function GET() {
  const user = await prisma.user.findFirst()

  if (!user) {
    return Response.json({ error: "No User found" })
  }

  const board = await prisma.board.create({
    data: {
      title: "My First Board",
      userId: user.id,
    },
  })

  return Response.json(board)
}
