import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function GET() {
  try {
    const vaultPath = path.join(process.cwd(), ".vault.json");
    const vaultData = await fs.readFile(vaultPath, "utf-8");
    const parsed = JSON.parse(vaultData);
    return NextResponse.json({ connected: !!parsed.geminiKey });
  } catch {
    return NextResponse.json({ connected: false });
  }
}
