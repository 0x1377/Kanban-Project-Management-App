import { prisma } from "@/lib/prisma"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { listId } = await req.json()

  const lastCard = await prisma.card.findFirst({
    where: { listId },
    orderBy: { position: "desc" },
  })

  const position = lastCard ? lastCard.position + 1 : 0

  const card = await prisma.card.update({
    where: { id },
    data: {
      listId,
      position,
    },
  })

  return Response.json(card)
}
