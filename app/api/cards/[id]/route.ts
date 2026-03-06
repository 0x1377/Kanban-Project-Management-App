import { prisma } from "@/lib/prisma"

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const body = await req.json()

  const updated = await prisma.card.update({
    where: { id },
    data: {
      description: body.description,
    },
  })

  return Response.json(updated)
}
