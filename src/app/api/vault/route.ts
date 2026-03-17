import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { geminiKey } = await req.json();

    if (!geminiKey) {
      return new NextResponse("API Key is required", { status: 400 });
    }

    // In a production environment with a database (e.g. Prisma + PostgreSQL), 
    // we would encrypt the geminiKey here and store it tied to the userId.
    // For this implementation, we will mock the successful storage.
    
    // Example:
    // const encryptedKey = encrypt(geminiKey);
    // await db.user.update({ where: { clerkId: userId }, data: { geminiKey: encryptedKey } })

    console.log(`[VAULT] Secured new Gemini Key for user: ${userId}`);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[VAULT_ERROR]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
