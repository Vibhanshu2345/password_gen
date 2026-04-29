import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/(auth)/auth/[...nextauth]/options";
import { prisma } from "@/app/api/lib/prisma";


export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const id = params?.id;
    if (!id) return NextResponse.json({ error: "id_required" }, { status: 400 });

    const existing = await prisma.passwordmodel.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (existing.userId !== userId) return NextResponse.json({ error: "forbidden" }, { status: 403 });

    await prisma.passwordmodel.delete({ where: { id } });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "delete_failed" }, { status: 500 });
  }
}
