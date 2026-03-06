import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const body = await req.json()

  const board = await prisma.board.create({
    data: {
      title: body.title,
      userId: body.userId,
    },
  })

  return Response.json(board)
}

export async function GET() {
  const boards = await prisma.board.findMany({
    include: {
      lists: {
        include: {
          cards: {
            orderBy: {
              position: "asc",
            },
          },
        },
      },
    },
  })

  return Response.json(boards)
}
