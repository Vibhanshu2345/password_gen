import bcrypt from "bcryptjs";
import argon2 from "argon2";
import { createHash, webcrypto as crypto } from "node:crypto";
import { prisma } from "../../lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../../(auth)/auth/[...nextauth]/options";
import { NextResponse } from "next/server";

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

// Replace: entropy function to use pool-size * length
function calculateEntropyBits(password: string): number {
  if (!password) return 0;

  let poolSize = 0;

  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^A-Za-z0-9]/.test(password)) poolSize += 32;

  const uniqueChars = new Set(password).size;
  poolSize = Math.min(poolSize, uniqueChars * 10);

  if (poolSize <= 1) return 0;

  const entropy = password.length * Math.log2(poolSize);
  return Number(entropy.toFixed(2));
}

function determineStatus(entropyBits: number): "weak" | "medium" | "strong" {
  if (entropyBits >= 60) return "strong";
  if (entropyBits >= 40) return "medium";
  return "weak";
}

export async function PUT(request: Request) {
  try {
    const data = await request.json();
    const { password, website } = data;

   const user =  await getServerSession(authOptions)
   const tempuserid = "e4a94f08-4bc2-4cd4-b255-725b18cf6b6d";


    if (typeof password !== "string" || password.length === 0) {
      return new Response(JSON.stringify({ error: "password is required" }));
    }
    if (typeof website !== "string" || website.trim().length === 0) {
      return new Response(JSON.stringify({ error: "website is required" }));
    }


    const counts = {
      lowercasecount: toInt(data?.lowercasecount),
      uppercasecount: toInt(data?.uppercasecount),
      numberscount: toInt(data?.numberscount),
      symbolscount: toInt(data?.symbolscount),
      specialCharscount: toInt(data?.specialCharscount),
    };
    

    const bcryptPassword = (await bcrypt.hash(password, 12)).slice(0, 64);
    const argon2Password = (await argon2.hash(password)).slice(0, 64);
    const sha256Password = (await sha256Hex(password)).slice(0, 64) ;

    const entropyBits = calculateEntropyBits(password);
    const status = determineStatus(entropyBits);
    const length = password.length;
    console.log("Entropy Bits:", entropyBits);  

    const savedata = await prisma.passwordmodel.create({
      data: {
        website: website.trim(),
        length,
        password,           
        status,             
        bcryptpass: bcryptPassword,
        argon2pass: argon2Password,
        cryptojspass: sha256Password,
        entropy: entropyBits,
        lowercasecount: counts.lowercasecount,
        uppercasecount: counts.uppercasecount,
        numberscount: counts.numberscount,
        symbolscount: counts.symbolscount,
        specialCharscount: counts.specialCharscount,
        userId: user?.user?.id || tempuserid          
      },
    });

 return NextResponse.json({message: "Password saved ", success: true, password: savedata }, { status: 200 });                              
  } catch (error) {
    return NextResponse.json({ error: error }, { status: 400 });  
  }
}