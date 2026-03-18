import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { prompt, aspectRatio = "9:16", quality = "fast" } = await req.json();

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

    const modelName = quality === "quality"
      ? "veo-3.1-generate-preview"
      : "veo-3.1-fast-generate-preview";

    console.log(`[ANIMATE] Starting Veo 3.1 video generation...`);
    console.log(`[ANIMATE] Model: ${modelName} | Aspect: ${aspectRatio}`);
    console.log(`[ANIMATE] Prompt: ${prompt.slice(0, 100)}...`);

    const ai = new GoogleGenAI({ apiKey: geminiKey });

    let operation = await ai.models.generateVideos({
      model: modelName,
      prompt: prompt,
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

    console.log(`[ANIMATE] ✅ Video saved to ${videoPath}`);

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
      }, { status: 200 }); // 200 so the UI can handle gracefully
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
