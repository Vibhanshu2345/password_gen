import { prisma } from "../../lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../../(auth)/auth/[...nextauth]/options";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id|| "3ea50443-0fd8-4841-9139-dee9b17b0d63";
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

 

  try {
    const items = await prisma.passwordmodel.findMany({
        where: { userId },
    });
 
    return NextResponse.json({ items }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "failed_to_fetch" }, { status: 500 });
  }
}
