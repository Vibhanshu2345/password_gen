import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import argon2 from "argon2";
import { createHash, webcrypto as crypto } from "node:crypto";
import { authOptions } from "@/app/api/(auth)/auth/[...nextauth]/options";
import { prisma } from "@/app/api/lib/prisma";

const toInt = (n: unknown) => {
  const num = Number(n);
  return Number.isFinite(num) ? Math.max(0, Math.floor(num)) : 0;
};

async function sha256Hex(input: string): Promise<string> {
  if (crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
    const bytes = new Uint8Array(digest);
    return Array.from(bytes).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  return createHash("sha256").update(input).digest("hex");
}

// Pool-size entropy: length * log2(poolSize)
function calculateEntropyBits(
  password: string,
  counts?: {
    lowercasecount?: number;
    uppercasecount?: number;
    numberscount?: number;
    symbolscount?: number;
    specialCharscount?: number;
  }
): number {
  const length = password.length;
  if (length === 0) return 0;

  const lc = counts ? toInt(counts.lowercasecount) : undefined;
  const uc = counts ? toInt(counts.uppercasecount) : undefined;
  const nc = counts ? toInt(counts.numberscount) : undefined;
  const sc = counts ? toInt(counts.symbolscount) : undefined;
  const spc = counts ? toInt(counts.specialCharscount) : undefined;

  const hasLower = lc !== undefined ? lc > 0 : /[a-z]/.test(password);
  const hasUpper = uc !== undefined ? uc > 0 : /[A-Z]/.test(password);
  const hasDigits = nc !== undefined ? nc > 0 : /\d/.test(password);
  const hasPunct =
    sc !== undefined || spc !== undefined
      ? Math.max(sc ?? 0, spc ?? 0) > 0
      : /[^A-Za-z0-9]/.test(password);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigits) poolSize += 10;
  if (hasPunct) poolSize += 33;

  if (poolSize === 0) return 0;
  return length * Math.log2(poolSize);
}

function determineStatus(entropyBits: number): "weak" | "medium" | "strong" {
  if (entropyBits >= 60) return "strong";
  if (entropyBits >= 40) return "medium";
  return "weak";
}

export async function POST(request: Request,
    context: { params: Promise<{ id: string }> }
 ) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    
    const userId = session.user.id;
    const id = (await context.params).id;
    if (!id) return NextResponse.json({ error: "id_required" }, { status: 400 });

    const existing = await prisma.passwordmodel.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (existing.userId !== userId) return NextResponse.json({ error: "forbidden" }, { status: 403 });

    const body = await request.json();
    const { password, website } = body ?? {};

    const updateData: Record<string, any> = {};

    if (typeof website === "string") {
      const trimmed = website.trim();
      if (trimmed.length === 0) return NextResponse.json({ error: "invalid_website" }, { status: 400 });
      updateData.website = trimmed;
    }

    if (typeof password === "string" && password.length > 0) {
      // Calculate character counts from password
      const lowercasecount = (password.match(/[a-z]/g) || []).length;
      const uppercasecount = (password.match(/[A-Z]/g) || []).length;
      const numberscount = (password.match(/[0-9]/g) || []).length;
      const symbolscount = (password.match(/[^a-zA-Z0-9]/g) || []).length;
      
      const counts = {
        lowercasecount,
        uppercasecount,
        numberscount,
        symbolscount,
        specialCharscount: symbolscount,
      };

      const bcryptPassword = (await bcrypt.hash(password, 12)).slice(0, 64);
      const argon2Password = (await argon2.hash(password)).slice(0, 64);
      const sha256Password = (await sha256Hex(password)).slice(0, 64);

      const entropyBits = calculateEntropyBits(password, counts);
      const status = determineStatus(entropyBits);

      updateData.length = password.length;
      updateData.password = password;
      updateData.status = status;
      updateData.bcryptpass = bcryptPassword;
      updateData.argon2pass = argon2Password;
      updateData.cryptojspass = sha256Password;
      updateData.entropy = entropyBits;
      updateData.lowercasecount = lowercasecount;
      updateData.uppercasecount = uppercasecount;
      updateData.numberscount = numberscount;
      updateData.symbolscount = symbolscount;
      updateData.specialCharscount = symbolscount;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "no_fields_to_update" }, { status: 400 });
    }

    updateData.isupdatepassword = true;

    const updated = await prisma.passwordmodel.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        website: true,
        length: true,
        status: true,
        entropy: true,
        lowercasecount: true,
        uppercasecount: true,
        numberscount: true,
        symbolscount: true,
        specialCharscount: true,
        updatedAt: true,
        bcryptpass: true,
        isupdatepassword: true,
      },
    });

    return NextResponse.json({ success: true, password: updated }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "update_failed" }, { status: 500 });
  }
}
