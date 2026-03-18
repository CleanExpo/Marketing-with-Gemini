import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { GoogleGenAI } from "@google/genai";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { prompt, aspectRatio = "9:16", quality = "fast", brandName } = await req.json();

    if (!prompt) {
      return new NextResponse("Prompt is required", { status: 400 });
    }

    // Read API key from vault
    const vaultPath = path.join(process.cwd(), ".vault.json");
    let geminiKey = "";
    try {
      const vaultData = await fs.readFile(vaultPath, "utf-8");
      geminiKey = JSON.parse(vaultData).geminiKey;
    } catch {
      return new NextResponse("Missing API Key. Connect your key first.", { status: 403 });
    }

    // ── PHASE 1: Gemini 3 Flash — Rewrite prompt for cinematic video ──
    console.log(`[ANIMATE] Phase 1: Gemini 3 Flash prompt enhancement...`);
    const textAI = new GoogleGenerativeAI(geminiKey);
    const gemini = textAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const directorPrompt = `You are a cinematic video director. Convert the following image prompt into a Veo 3.1 video generation prompt.

RULES:
1. Describe VISUAL SCENES ONLY — camera movements, lighting, atmosphere, and motion.
2. NEVER include any text, titles, words, watermarks, or written language in the video. Veo cannot render readable text.
3. Focus on: smooth camera pans, cinematic lighting, product hero shots, lifestyle action.
4. Keep it under 80 words. Output only the final video prompt, nothing else.
5. Make it feel premium and cinematic, like an ad for ${brandName || "a luxury brand"}.

Original image prompt:
${prompt}`;

    const geminiResult = await gemini.generateContent({
      contents: [{ role: "user", parts: [{ text: directorPrompt }] }],
    });

    let videoPrompt = geminiResult.response.text().trim();
    // Strip any markdown formatting if present
    videoPrompt = videoPrompt.replace(/^```[\s\S]*?\n/, "").replace(/```$/, "").trim();

    console.log(`[ANIMATE] Enhanced prompt: ${videoPrompt.slice(0, 120)}...`);

    // ── PHASE 2: Veo 3.1 — Generate the video ──
    const modelName = quality === "quality"
      ? "veo-3.1-generate-preview"
      : "veo-3.1-fast-generate-preview";

    console.log(`[ANIMATE] Phase 2: Veo 3.1 generation | Model: ${modelName} | Aspect: ${aspectRatio}`);

    const ai = new GoogleGenAI({ apiKey: geminiKey });

    let operation = await ai.models.generateVideos({
      model: modelName,
      prompt: videoPrompt,
      config: {
        aspectRatio: aspectRatio,
        durationSeconds: 8,
        personGeneration: "allow_all",
      },
    });

    // Poll until complete (max 5 minutes)
    const maxPolls = 30;
    let polls = 0;
    while (!operation.done && polls < maxPolls) {
      console.log(`[ANIMATE] Polling... (${polls + 1}/${maxPolls})`);
      await new Promise((resolve) => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation });
      polls++;
    }

    if (!operation.done) {
      console.error("[ANIMATE] Timed out waiting for video generation");
      return new NextResponse("Video generation timed out", { status: 504 });
    }

    const generatedVideo = operation.response?.generatedVideos?.[0];
    if (!generatedVideo?.video) {
      console.error("[ANIMATE] No video in response");
      return new NextResponse("No video generated", { status: 500 });
    }

    // Save to local file for serving
    const videoFileName = `video-${Date.now()}.mp4`;
    const videoDir = path.join(process.cwd(), "public", "generated");
    await fs.mkdir(videoDir, { recursive: true });
    const videoPath = path.join(videoDir, videoFileName);

    // Download and save the video
    await ai.files.download({
      file: generatedVideo.video,
      downloadPath: videoPath,
    });

    console.log(`[ANIMATE] Video saved to ${videoPath}`);

    return NextResponse.json({
      success: true,
      videoUrl: `/generated/${videoFileName}`,
      model: modelName,
    });
  } catch (error: any) {
    console.error("[ANIMATE_ERROR]", error?.message || error);

    // Handle specific API errors gracefully
    if (error?.status === 404 || error?.message?.includes("404")) {
      return NextResponse.json({
        success: false,
        error: "Veo 3.1 is not available on your API key tier. Upgrade at ai.google.dev.",
        skipStep: true,
      }, { status: 200 });
    }

    if (error?.status === 403 || error?.message?.includes("403")) {
      return NextResponse.json({
        success: false,
        error: "Veo 3.1 access denied. Your API key may need additional permissions.",
        skipStep: true,
      }, { status: 200 });
    }

    return new NextResponse("Video generation failed", { status: 500 });
  }
}
