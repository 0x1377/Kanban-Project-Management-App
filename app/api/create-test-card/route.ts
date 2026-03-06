import { prisma } from "@/lib/prisma"

export async function GET() {
  const list = await prisma.list.findFirst()

  if (!list) {
    return Response.json({ error: "No list found" })
  }

  const card = await prisma.card.create({
    data: {
      title: "First Task",
      listId: list.id,
    },
  })

  return Response.json(card)
}
