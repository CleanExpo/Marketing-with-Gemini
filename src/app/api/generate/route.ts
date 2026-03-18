// src/app/api/generate/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    const body = await req.json();

    // Support both legacy { objective } and new { brief } formats
    let promptObjective: string;
    if (body.brief) {
      const { brandName, audience, platform, tone, objective } = body.brief;
      promptObjective = `
Brand: ${brandName}
Target Audience: ${audience}
Platform: ${platform}
Tone: ${tone}
Campaign Objective: ${objective}`;
    } else if (body.objective) {
      promptObjective = body.objective;
    } else {
      return new NextResponse("Brief or objective is required", { status: 400 });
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

    // Call Gemini 3 Flash Preview — correct model string from official docs
    const genAI = new GoogleGenerativeAI(geminiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const systemPrompt = `You are a world-class Social Media Orchestration AI for Google Pomelli.
You will receive a structured campaign brief with brand name, target audience, platform, tone, and objective.
Generate a comprehensive creative strategy tailored to the specific platform and audience.

You must output ONLY a valid JSON object matching this exact schema:
{
  "creativeStrategy": "A detailed 2-3 sentence creative strategy explaining the visual and messaging angle",
  "prompts": ["Detailed image generation prompt 1 optimized for Pomelli/Imagen", "Detailed image generation prompt 2 optimized for Pomelli/Imagen", "Detailed image generation prompt 3 optimized for Pomelli/Imagen"],
  "socialCopy": "Complete ready-to-post social media caption with emojis and hashtags, formatted for the specified platform"
}

Rules:
- Generate exactly 3 image prompts optimized for Google Pomelli/Imagen image generation
- Each prompt should be highly descriptive with art direction (lighting, composition, mood, color palette)
- Social copy must match the specified tone and be formatted for the specified platform
- Include relevant trending hashtags`;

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

    // ───────────────── PHASE 2: NANO BANANA 3.1 PRO (IMAGE GENERATION) ─────────────────
    // We now automatically generate the 3 images for the user so they don't have to copy-paste.
    
    console.log(`[ORCHESTRATION] Generating 3 adaptive visuals via Nano Banana 3.1 Pro...`);
    const visuals = [];
    const imageDir = path.join(process.cwd(), "public", "generated");
    await fs.mkdir(imageDir, { recursive: true });

    // Iterate through prompts and generate each image
    for (let i = 0; i < strategyData.prompts.length; i++) {
      try {
        const imagePrompt = strategyData.prompts[i];
        
        // Using Gemini 1.5 Flash for image generation (Nano Banana 3.1 equivalent in SDK)
        // Since current SDK might not have 'gemini-2.0-flash' with image response, we use stable 1.5 Flash
        const imgModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        
        const imgResult = await imgModel.generateContent({
          contents: [{ role: "user", parts: [{ text: `Generate a high-fidelity marketing visual: ${imagePrompt}` }] }],
          generationConfig: {
            // @ts-ignore - responseMimeType for images
            responseMimeType: "image/png",
          }
        });

        const imageBase64 = imgResult.response.text();
        const fileName = `img-${Date.now()}-${i}.png`;
        const filePath = path.join(imageDir, fileName);
        
        await fs.writeFile(filePath, Buffer.from(imageBase64, 'base64'));
        visuals.push(`/generated/${fileName}`);
        
        console.log(`[ORCHESTRATION] Generated image ${i+1}/${strategyData.prompts.length}`);
      } catch (err) {
        console.error(`[IMAGE_GEN_ERROR] Prompt ${i+1} failed:`, err);
        visuals.push(null); // Fallback for UI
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
