import { NextRequest, NextResponse } from "next/server";
import { downloadTikTokVideo, isValidTikTokUrl } from "@/lib/tiktok";
import { analyzeVideos, cleanupFiles } from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";

export const maxDuration = 120; // Allow up to 2 minutes for video processing

export async function POST(request: NextRequest) {
    const downloadedFiles: string[] = [];

    try {
        const body = await request.json();
        const { urls } = body;

        // Validate input
        if (!urls || !Array.isArray(urls) || urls.length === 0) {
            return NextResponse.json(
                { error: "Vui lòng cung cấp ít nhất 1 link TikTok" },
                { status: 400 }
            );
        }

        if (urls.length > 5) {
            return NextResponse.json(
                { error: "Tối đa 5 link TikTok" },
                { status: 400 }
            );
        }

        // Validate each URL
        const invalidUrls = urls.filter(
            (url: string) => !isValidTikTokUrl(url)
        );
        if (invalidUrls.length > 0) {
            return NextResponse.json(
                {
                    error: `URL không hợp lệ: ${invalidUrls.join(", ")}`,
                },
                { status: 400 }
            );
        }

        // Download all videos
        for (const url of urls) {
            try {
                const filePath = await downloadTikTokVideo(url);
                downloadedFiles.push(filePath);
            } catch (downloadError) {
                console.error({ error: downloadError }, "Failed to download video");
                // Clean up any files already downloaded
                await cleanupFiles(downloadedFiles);
                return NextResponse.json(
                    {
                        error: `Không thể tải video từ: ${url}. Video có thể riêng tư hoặc đã bị xóa.`,
                    },
                    { status: 400 }
                );
            }
        }

        // Analyze videos with Gemini
        const analysisResult = await analyzeVideos(downloadedFiles);

        // Try to save to Supabase if user is authenticated
        try {
            const supabase = await createClient();
            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (user) {
                await supabase.from("analyses").insert({
                    user_id: user.id,
                    urls: urls,
                    keywords: analysisResult.keywords,
                    content_strategy: analysisResult.contentStrategy,
                    actionable_guidance: analysisResult.actionableGuidance,
                    channel_summary: analysisResult.channelSummary,
                });
            }
        } catch (dbError) {
            // Non-critical — analysis still succeeds even if save fails
            console.error({ error: dbError }, "Failed to save analysis to database");
        }

        // Cleanup temp files
        await cleanupFiles(downloadedFiles);

        return NextResponse.json(analysisResult);
    } catch (error) {
        // Cleanup on any error
        await cleanupFiles(downloadedFiles);

        console.error({ error }, "Analysis failed");
        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Đã xảy ra lỗi trong quá trình phân tích",
            },
            { status: 500 }
        );
    }
}
