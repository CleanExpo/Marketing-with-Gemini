// src/app/api/generate/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    // Temporarily bypass auth check for local development using the local vault
    // if (!userId) {
    //   return new NextResponse("Unauthorized", { status: 401 });
    // }

    const { objective } = await req.json();
    if (!objective) {
      return new NextResponse("Objective is required", { status: 400 });
    }

    // Read the locally stored Vault JSON
    const vaultPath = path.join(process.cwd(), ".vault.json");
    let geminiKey = "";
    try {
      const vaultData = await fs.readFile(vaultPath, "utf-8");
      geminiKey = JSON.parse(vaultData).geminiKey;
    } catch {
      return new NextResponse("Missing Gemini API Key in Vault. Please visit Settings to secure your key.", { status: 403 });
    }

    console.log(`[ORCHESTRATION] Initiated generation for user: ${userId || "local-test-user"}`);
    console.log(`[ORCHESTRATION] Objective: ${objective}`);

    // Call Real Gemini — using correct model string from official docs:
    // https://ai.google.dev/gemini-api/docs/models/gemini-3-flash-preview
    const genAI = new GoogleGenerativeAI(geminiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const systemPrompt = `You are a world-class Social Media Orchestration AI for Google Pomelli.
The user will provide a campaign objective. 
You must output ONLY a valid JSON object matching this exact schema:
{
  "creativeStrategy": "string explaining the angle",
  "prompts": ["string image generation prompt 1", "string image generation prompt 2"],
  "socialCopy": "string of the ideal social media caption including hashtags"
}`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\nUser Objective: ${objective}` }] }],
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
