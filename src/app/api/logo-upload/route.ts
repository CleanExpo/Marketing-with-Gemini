import { NextResponse } from "next/server";
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("logo") as File;

    if (!file) {
      return new NextResponse("No logo file provided", { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const logoPath = path.join(process.cwd(), "public", "brand-logo.png");
    await fs.writeFile(logoPath, buffer);

    console.log(`[LOGO] Brand logo saved: ${logoPath} (${buffer.length} bytes)`);

    // Extract dominant color from the logo using Sharp
    let brandColor: string | null = null;
    try {
      const { dominant } = await sharp(buffer).stats();
      brandColor = `#${dominant.r.toString(16).padStart(2, '0')}${dominant.g.toString(16).padStart(2, '0')}${dominant.b.toString(16).padStart(2, '0')}`;
      console.log(`[LOGO] Brand color extracted: ${brandColor}`);
    } catch (err) {
      console.error("[LOGO] Color extraction failed:", err);
    }

    return NextResponse.json({
      success: true,
      logoUrl: "/brand-logo.png",
      size: buffer.length,
      brandColor,
    });
  } catch (error: any) {
    console.error("[LOGO_UPLOAD_ERROR]", error?.message || error);
    return new NextResponse("Logo upload failed", { status: 500 });
  }
}
