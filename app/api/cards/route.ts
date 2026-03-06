import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const body = await req.json()

  const { title, listId } = body

  const lastCard = await prisma.card.findFirst({
    where: { listId },
    orderBy: { position: "desc" },
  })

  const position = lastCard ? lastCard.position + 1 : 0

  const card = await prisma.card.create({
    data: {
      title,
      listId,
      position,
    },
  })

  return Response.json(card)
}
