import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { GoogleGenAI } from "@google/genai";
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    const body = await req.json();

    // ── FAST PATH: Single image regeneration (skips Gemini strategy) ──
    if (body.regeneratePrompt) {
      const vaultPath = path.join(process.cwd(), ".vault.json");
      let geminiKey = "";
      try {
        const vaultData = await fs.readFile(vaultPath, "utf-8");
        geminiKey = JSON.parse(vaultData).geminiKey;
      } catch {
        return new NextResponse("Missing Gemini API Key in Vault.", { status: 403 });
      }

      console.log(`[REGEN] Regenerating single image with enhanced prompt...`);
      const ai = new GoogleGenAI({ apiKey: geminiKey });
      const imageDir = path.join(process.cwd(), "public", "generated");
      await fs.mkdir(imageDir, { recursive: true });

      try {
        const imgResult = await ai.models.generateImages({
          model: "imagen-4.0-generate-001",
          prompt: body.regeneratePrompt,
          config: { aspectRatio: body.aspectRatio || "1:1", numberOfImages: 1 },
        });
        const generatedImage = imgResult.generatedImages?.[0];
        if (generatedImage?.image?.imageBytes) {
          const fileName = `img-regen-${Date.now()}.png`;
          const filePath = path.join(imageDir, fileName);
          const rawBuffer = Buffer.from(generatedImage.image.imageBytes, 'base64');
          await fs.writeFile(filePath, rawBuffer);

          // Apply logo watermark if present
          const logoPath = path.join(process.cwd(), "public", "brand-logo.png");
          try {
            await fs.access(logoPath);
            const imgMeta = await sharp(filePath).metadata();
            const logoSize = Math.round((imgMeta.width || 1024) * 0.2);
            const logoBuffer = await sharp(logoPath)
              .resize(logoSize, logoSize, { fit: "inside" })
              .ensureAlpha(0.85)
              .toBuffer();
            await sharp(filePath)
              .composite([{ input: logoBuffer, gravity: "southeast" }])
              .toFile(filePath.replace('.png', '-stamped.png'));
            await fs.rename(filePath.replace('.png', '-stamped.png'), filePath);
          } catch { /* no logo — skip */ }

          console.log(`[REGEN] Image saved: ${fileName}`);
          return NextResponse.json({ generatedImages: [`/generated/${fileName}`] });
        }
        return NextResponse.json({ generatedImages: [null] });
      } catch (err) {
        console.error("[REGEN_ERROR]", err);
        return NextResponse.json({ generatedImages: [null] });
      }
    }

    // ── URL Detection & Real Content Scraping ──
    let promptObjective: string;
    let scrapedContext = "";

    // Detect if the input contains a URL and scrape it
    const urlRegex = /https?:\/\/[^\s,]+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}[^\s,]*/;
    const inputText = body.simpleDescription || "";
    const urlMatch = inputText.match(urlRegex);

    if (urlMatch && !body.selectedAngle) {
      let targetUrl = urlMatch[0];
      if (!targetUrl.startsWith("http")) targetUrl = `https://${targetUrl}`;

      console.log(`[ORCHESTRATION] Scraping business URL: ${targetUrl}`);
      try {
        const scrapeRes = await fetch(targetUrl, {
          headers: { "User-Agent": "NanoBanana/4.0 MarketingBot" },
          signal: AbortSignal.timeout(8000),
        });
        const html = await scrapeRes.text();

        // Extract meaningful content from HTML
        const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const metaDescMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["']/i);
        const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').trim()).filter(Boolean);
        const h2Matches = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').trim()).filter(Boolean).slice(0, 8);

        // Extract body text (strip tags, limit to 3000 chars)
        const bodyText = html
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<nav[\s\S]*?<\/nav>/gi, '')
          .replace(/<footer[\s\S]*?<\/footer>/gi, '')
          .replace(/<header[\s\S]*?<\/header>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 3000);

        scrapedContext = `
── SCRAPED BUSINESS DATA (from ${targetUrl}) ──
Page Title: ${titleMatch?.[1]?.trim() || "N/A"}
Meta Description: ${metaDescMatch?.[1]?.trim() || "N/A"}
Main Headings (H1): ${h1Matches.join(" | ") || "N/A"}
Sub-Headings (H2): ${h2Matches.join(" | ") || "N/A"}
Page Content (excerpt): ${bodyText.slice(0, 2500)}
────────────────────────────────────`;

        console.log(`[ORCHESTRATION] Scraped ${bodyText.length} chars from ${targetUrl}`);
      } catch (err) {
        console.warn(`[ORCHESTRATION] URL scrape failed: ${err}. Proceeding with text-only input.`);
      }
    }

    if (body.selectedAngle) {
      promptObjective = `SELECTED ANGLE ID: ${body.selectedAngle}\nOriginal Input: ${body.simpleDescription || ""}\n${scrapedContext}`;
    } else if (body.simpleDescription) {
      promptObjective = `User Input: ${body.simpleDescription}\n${scrapedContext}`;
    } else if (body.brief) {
      const { brandName, audience, platform, tone, objective } = body.brief;
      promptObjective = `Brand: ${brandName}\nAudience: ${audience}\nPlatform: ${platform}\nTone: ${tone}\nObjective: ${objective}`;
    } else {
      return new NextResponse("Brief or description is required", { status: 400 });
    }

    // Read the locally stored Vault JSON
    const vaultPath = path.join(process.cwd(), ".vault.json");
    let geminiKey = "";
    try {
      const vaultData = await fs.readFile(vaultPath, "utf-8");
      geminiKey = JSON.parse(vaultData).geminiKey;
    } catch {
      return new NextResponse("Missing Gemini API Key in Vault. Please connect your key first.", { status: 403 });
    }

    console.log(`[ORCHESTRATION] Generation for user: ${userId || "local-test-user"}`);

    // Call Gemini 3 Flash — latest reasoning model
    const genAI = new GoogleGenerativeAI(geminiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const systemPrompt = `You are Nano Banana 4.0 Pro — an elite Marketing Strategist.
You will receive a user input (URL, business description, or selected angle) along with SCRAPED BUSINESS DATA if available.

CRITICAL RULES:
- You MUST base all strategy on REAL DATA from the scraped content. Do NOT invent products or services.
- Reference ACTUAL products, services, features, and value propositions found on their website.
- Use the business's REAL brand language and terminology, not generic marketing jargon.
- Every angle MUST be directly tied to a specific product, service, or unique selling point from the data.

Phase 1: Discovery (when no 'selectedAngle' is provided)
1. Analyze the scraped business data (title, headings, content) to identify:
   - What the business actually sells (products/services)
   - Who their target audience is (from the content tone and language)
   - Their key differentiators and value propositions
2. Return needsAngleSelection: true with 3 angles that are SPECIFIC to this business.
   - BAD: "The Efficiency Expert" (generic)
   - GOOD: "The 24/7 Water Damage Response" (specific to a restoration company)
3. If the input is too vague and no URL data was scraped, return needsClarification: true.

Phase 2: Full Strategy (when 'selectedAngle' IS provided)
Generate a complete creative strategy based on the selected angle AND the real business data:
1. creativeStrategy: 2-3 paragraphs referencing actual products/services.
2. prompts: Exactly 3 Imagen 4.0 prompts. Each must be:
   - Photorealistic, 8K, cinematic quality
   - NEVER include ANY text, words, logos, or written language in the image
   - Focus on visual storytelling: products in use, lifestyle scenes, hero shots
   - Reference the real products/services, materials, environments from the business
3. socialCopy: Platform-optimized copy that references real services and includes a call-to-action.

Output ONLY valid JSON:
{
  "needsAngleSelection": boolean,
  "angles": [
    { "id": "angle1", "title": "...", "description": "...", "icon": "emoji" },
    { "id": "angle2", "title": "...", "description": "...", "icon": "emoji" },
    { "id": "angle3", "title": "...", "description": "...", "icon": "emoji" }
  ],
  "needsClarification": boolean,
  "question": "Only if information is too sparse to even find angles",
  "creativeStrategy": "Only if angle is selected — reference real business data",
  "prompts": ["Only if angle is selected — photorealistic, NO TEXT in images"],
  "socialCopy": "Only if angle is selected — platform-specific, references real services",
  "extractedBrief": { "brandName": "...", "audience": "...", "platform": "..." }
}

Rules:
- Default platform to LinkedIn for business URLs, Instagram for consumer/lifestyle brands.
- If scraped data is provided, you MUST use it. Never ignore it.
- Angles must be distinct, specific, and rooted in evidence from the business data.
- Image prompts MUST say "no text, no words, no logos, no written language" explicitly.`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\n${promptObjective}` }] }],
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    let responseText = result.response.text().trim();
    if (responseText.startsWith("```json")) {
       responseText = responseText.replace(/^```json/,"").replace(/```$/,"").trim();
    }
    
    const strategyData = JSON.parse(responseText);

    // ───────────────── BRANCHING: DISCOVERY vs GENERATION ─────────────────
    
    // If we need an angle or clarification, return immediately without generating images.
    if (strategyData.needsAngleSelection || strategyData.needsClarification) {
      return NextResponse.json(strategyData);
    }

    // ───────────────── PHASE 2: NANO BANANA 4.0 PRO (IMAGE GENERATION) ─────────────────
    // We now automatically generate the 3 images for the user once the angle is confirmed.
    
    console.log(`[ORCHESTRATION] Generating 3 adaptive visuals via Nano Banana 4.0 Pro (Imagen 4.0)...`);
    const visuals = [];
    const imageDir = path.join(process.cwd(), "public", "generated");
    await fs.mkdir(imageDir, { recursive: true });

    // Initialize Sovereign Nano Banana Core
    const ai = new GoogleGenAI({ apiKey: geminiKey });

    // Iterate through prompts and generate each image
    if (strategyData.prompts && Array.isArray(strategyData.prompts)) {
      for (let i = 0; i < strategyData.prompts.length; i++) {
        try {
          const imagePrompt = strategyData.prompts[i];
          
          console.log(`[ORCHESTRATION] Rendering visual ${i+1}...`);
          
          // Use Imagen 4.0 via GenAI SDK
          const imgResult = await ai.models.generateImages({
            model: "imagen-4.0-generate-001",
            prompt: imagePrompt,
            config: {
              aspectRatio: body.aspectRatio || "1:1",
              numberOfImages: 1,
            }
          });

          const generatedImage = imgResult.generatedImages?.[0];
          if (generatedImage?.image?.imageBytes) {
            const fileName = `img-${Date.now()}-${i}.png`;
            const filePath = path.join(imageDir, fileName);
            
            // Image 4.0 returns data directly in 'imageBytes' (base64)
            const rawBuffer = Buffer.from(generatedImage.image.imageBytes, 'base64');
            await fs.writeFile(filePath, rawBuffer);

            // ── LOGO WATERMARK ──
            const logoPath = path.join(process.cwd(), "public", "brand-logo.png");
            try {
              await fs.access(logoPath);
              const imgMeta = await sharp(filePath).metadata();
              const logoSize = Math.round((imgMeta.width || 1024) * 0.2);
              const logoBuffer = await sharp(logoPath)
                .resize(logoSize, logoSize, { fit: "inside" })
                .ensureAlpha(0.85)
                .toBuffer();
              await sharp(filePath)
                .composite([{ input: logoBuffer, gravity: "southeast" }])
                .toFile(filePath.replace('.png', '-stamped.png'));
              // Replace original with stamped version
              await fs.rename(filePath.replace('.png', '-stamped.png'), filePath);
              console.log(`[ORCHESTRATION] Logo watermark applied to visual ${i+1}`);
            } catch {
              // No logo found — skip watermark silently
            }
            
            visuals.push(`/generated/${fileName}`);
            console.log(`[ORCHESTRATION] Visual ${i+1} saved: ${fileName}`);
          } else {
             console.error(`[IMAGE_GEN_ERROR] No data for prompt ${i+1}`, generatedImage);
             visuals.push(null);
          }
        } catch (err) {
          console.error(`[IMAGE_GEN_ERROR] Prompt ${i+1} failed:`, err);
          visuals.push(null);
        }
      }
    }
    
    return NextResponse.json({
      ...strategyData,
      generatedImages: visuals
    });
  } catch (error) {
    console.error("[GENERATE_ERROR]", error);
    return new NextResponse("Internal API Orchestration Error", { status: 500 });
  }
}
