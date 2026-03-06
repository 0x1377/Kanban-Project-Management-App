import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const body = await req.json()

  const list = await prisma.list.create({
    data: {
      title: body.title,
      boardId: body.boardId,
    },
  })

  return Response.json(list)
}
