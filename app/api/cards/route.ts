import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const body = await req.json()

  const card = await prisma.card.create({
    data:{
      title: body.title,
      listId: body.listId,
      position: 0,
    },
  })

  return Response.json(card)
}