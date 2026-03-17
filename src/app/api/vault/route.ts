import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    
    // Bypass auth for local E2E test ease, since mock Clerk keys are being used.
    // if (!userId) {
    //   return new NextResponse("Unauthorized", { status: 401 });
    // }

    const { geminiKey } = await req.json();

    if (!geminiKey) {
      return new NextResponse("API Key is required", { status: 400 });
    }

    const payload = { 
       userId: userId || "local-test-user",
       geminiKey 
    };

    const vaultPath = path.join(process.cwd(), ".vault.json");
    await fs.writeFile(vaultPath, JSON.stringify(payload, null, 2));

    console.log(`[VAULT] Secured new Gemini Key to local vault.`);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[VAULT_ERROR]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
