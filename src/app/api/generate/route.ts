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
    if (responseText.startsWith("\`\`\`json")) {
       responseText = responseText.replace(/^\`\`\`json/,"").replace(/\`\`\`$/,"").trim();
    }
    
    return NextResponse.json(JSON.parse(responseText));
  } catch (error) {
    console.error("[GENERATE_ERROR]", error);
    return new NextResponse("Internal API Orchestration Error", { status: 500 });
  }
}
