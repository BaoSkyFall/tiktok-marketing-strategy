import { GoogleGenAI } from "@google/genai";
import * as fs from "fs";
import * as path from "path";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set in environment variables");
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export interface AnalysisResult {
    keywords: Array<{
        term: string;
        category: string;
        relevance: string;
    }>;
    contentStrategy: Array<{
        title: string;
        description: string;
        icon: string;
    }>;
    actionableGuidance: Array<{
        step: number;
        title: string;
        description: string;
    }>;
    channelSummary: string;
}

const ANALYSIS_PROMPT = `You are an expert TikTok marketing analyst. Analyze these TikTok videos and provide a comprehensive marketing strategy breakdown.

Return your analysis as a JSON object with this EXACT structure (no markdown, no code fences, just raw JSON):
{
  "channelSummary": "A 2-3 sentence summary of the channel's niche, style, and target audience",
  "keywords": [
    {
      "term": "keyword or phrase",
      "category": "niche|hook|trend|audio|hashtag|style",
      "relevance": "high|medium"
    }
  ],
  "contentStrategy": [
    {
      "title": "Strategy element name",
      "description": "Detailed explanation of how this strategy works and why it's effective",
      "icon": "relevant emoji"
    }
  ],
  "actionableGuidance": [
    {
      "step": 1,
      "title": "Step title",
      "description": "Detailed, actionable instructions for this step"
    }
  ]
}

Requirements:
- Provide 8-15 keywords covering niche topics, hooks, trending sounds, and hashtag strategy
- Provide 4-6 content strategy elements (hooks, pacing, tone, editing style, posting patterns, audience engagement)
- Provide 6-8 actionable steps as a complete blueprint to replicate the channel's success
- Be specific and data-driven in your analysis
- Focus on what makes the content viral and engaging`;

export async function analyzeVideos(
    filePaths: string[]
): Promise<AnalysisResult> {
    const uploadedFiles = [];

    for (const filePath of filePaths) {
        const fileName = path.basename(filePath);
        const uploadResult = await ai.files.upload({
            file: filePath,
            config: {
                displayName: fileName,
            },
        });

        // Wait for file to be processed
        let file = uploadResult;
        while (file.state === "PROCESSING") {
            await new Promise((resolve) => setTimeout(resolve, 2000));
            const getResult = await ai.files.get({ name: file.name! });
            file = getResult;
        }

        if (file.state === "FAILED") {
            throw new Error(`File processing failed for ${fileName}`);
        }

        uploadedFiles.push(file);
    }

    const fileParts = uploadedFiles.map((file) => ({
        fileData: {
            fileUri: file.uri!,
            mimeType: file.mimeType!,
        },
    }));

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
            {
                role: "user",
                parts: [
                    ...fileParts,
                    { text: ANALYSIS_PROMPT },
                ],
            },
        ],
    });

    const responseText = response.text || "";

    // Clean potential markdown code fences
    const cleanedText = responseText
        .replace(/```json\s*/gi, "")
        .replace(/```\s*/g, "")
        .trim();

    const result: AnalysisResult = JSON.parse(cleanedText);
    return result;
}

export async function cleanupFiles(filePaths: string[]): Promise<void> {
    for (const filePath of filePaths) {
        try {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        } catch (error) {
            console.error({ error }, "Failed to cleanup temp file");
        }
    }
}
