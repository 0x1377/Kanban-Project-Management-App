import { prisma } from "@/lib/prisma"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { overId } = await req.json()

  const activeCard = await prisma.card.findUnique({
    where: { id },
  })

  const overCard = await prisma.card.findUnique({
    where: { id: overId },
  })

  if (!activeCard || !overCard) {
    return Response.json({ error: "card not found" }, { status: 404 })
  }

  const cards = await prisma.card.findMany({
    where: { listId: activeCard.listId },
    orderBy: { position: "asc" },
  })

  const activeIndex = cards.findIndex((c) => c.id === id)
  const overIndex = cards.findIndex((c) => c.id === overId)

  const [moved] = cards.splice(activeIndex, 1)
  cards.splice(overIndex, 0, moved)

  for (let i = 0; i < cards.length; i++) {
    await prisma.card.update({
      where: { id: cards[i].id },
      data: { position: i },
    })
  }

  return Response.json({ success: true })
}
