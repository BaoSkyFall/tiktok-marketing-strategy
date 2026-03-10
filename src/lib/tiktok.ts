import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import * as https from "https";
import * as http from "http";

/**
 * Extracts the direct video download URL from a TikTok page.
 * Falls back to constructing a download URL from the video ID.
 */
async function extractVideoUrl(tiktokUrl: string): Promise<string> {
    // Follow redirects and get the final page HTML
    const html = await fetchWithRedirects(tiktokUrl);

    // Try to extract video URL from the page's JSON data
    // TikTok embeds video data in a __UNIVERSAL_DATA_FOR_REHYDRATION__ script tag
    const universalDataMatch = html.match(
        /<script[^>]*id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/
    );

    if (universalDataMatch) {
        try {
            const data = JSON.parse(universalDataMatch[1]);
            const defaultScope = data?.["__DEFAULT_SCOPE__"];
            const videoDetail =
                defaultScope?.["webapp.video-detail"]?.["itemInfo"]?.["itemStruct"];

            if (videoDetail?.video?.downloadAddr) {
                return videoDetail.video.downloadAddr;
            }
            if (videoDetail?.video?.playAddr) {
                return videoDetail.video.playAddr;
            }
        } catch {
            // Continue to fallback methods
        }
    }

    // Fallback: Try SIGI_STATE
    const sigiMatch = html.match(
        /<script[^>]*id="SIGI_STATE"[^>]*>([\s\S]*?)<\/script>/
    );

    if (sigiMatch) {
        try {
            const data = JSON.parse(sigiMatch[1]);
            const itemModule = data?.ItemModule;
            if (itemModule) {
                const firstKey = Object.keys(itemModule)[0];
                const video = itemModule[firstKey]?.video;
                if (video?.downloadAddr) return video.downloadAddr;
                if (video?.playAddr) return video.playAddr;
            }
        } catch {
            // Continue to next fallback
        }
    }

    // Fallback: Try looking for video URL patterns directly in HTML
    const videoUrlMatch = html.match(
        /https?:\/\/[^"'\s]*?(?:play|download)[^"'\s]*?\.mp4[^"'\s]*/
    );
    if (videoUrlMatch) {
        return decodeURIComponent(videoUrlMatch[0].replace(/\\u002F/g, "/"));
    }

    throw new Error(
        `Could not extract video URL from TikTok page. The video may be private, deleted, or TikTok may have changed their page structure.`
    );
}

/**
 * Fetches a URL following redirects, with appropriate headers for TikTok.
 */
function fetchWithRedirects(
    url: string,
    maxRedirects = 5
): Promise<string> {
    return new Promise((resolve, reject) => {
        if (maxRedirects <= 0) {
            reject(new Error("Too many redirects"));
            return;
        }

        const client = url.startsWith("https") ? https : http;

        const req = client.get(
            url,
            {
                headers: {
                    "User-Agent":
                        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                    Accept:
                        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                    "Accept-Language": "en-US,en;q=0.9",
                },
            },
            (res) => {
                if (
                    res.statusCode &&
                    res.statusCode >= 300 &&
                    res.statusCode < 400 &&
                    res.headers.location
                ) {
                    fetchWithRedirects(res.headers.location, maxRedirects - 1)
                        .then(resolve)
                        .catch(reject);
                    return;
                }

                let body = "";
                res.on("data", (chunk) => (body += chunk));
                res.on("end", () => resolve(body));
                res.on("error", reject);
            }
        );

        req.on("error", reject);
        req.end();
    });
}

/**
 * Downloads a video file from a URL to a temp directory.
 */
function downloadFile(
    url: string,
    outputPath: string
): Promise<void> {
    return new Promise((resolve, reject) => {
        const client = url.startsWith("https") ? https : http;

        const req = client.get(
            url,
            {
                headers: {
                    "User-Agent":
                        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                    Referer: "https://www.tiktok.com/",
                },
            },
            (res) => {
                // Handle redirects
                if (
                    res.statusCode &&
                    res.statusCode >= 300 &&
                    res.statusCode < 400 &&
                    res.headers.location
                ) {
                    downloadFile(res.headers.location, outputPath)
                        .then(resolve)
                        .catch(reject);
                    return;
                }

                if (res.statusCode !== 200) {
                    reject(new Error(`Download failed with status ${res.statusCode}`));
                    return;
                }

                const stream = fs.createWriteStream(outputPath);
                res.pipe(stream);
                stream.on("finish", () => {
                    stream.close();
                    resolve();
                });
                stream.on("error", reject);
            }
        );

        req.on("error", reject);
        req.end();
    });
}

/**
 * Downloads a TikTok video to a temporary file.
 * Returns the path to the downloaded file.
 */
export async function downloadTikTokVideo(
    tiktokUrl: string
): Promise<string> {
    const videoUrl = await extractVideoUrl(tiktokUrl);

    const tmpDir = os.tmpdir();
    const fileName = `tiktok_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.mp4`;
    const outputPath = path.join(tmpDir, fileName);

    await downloadFile(videoUrl, outputPath);

    // Verify the file exists and has content
    const stats = fs.statSync(outputPath);
    if (stats.size === 0) {
        fs.unlinkSync(outputPath);
        throw new Error("Downloaded file is empty — video may be unavailable");
    }

    return outputPath;
}

/**
 * Validates that a URL is a valid TikTok video link.
 */
export function isValidTikTokUrl(url: string): boolean {
    const pattern =
        /^https?:\/\/(www\.|vm\.|vt\.)?tiktok\.com\/.+/i;
    return pattern.test(url.trim());
}
