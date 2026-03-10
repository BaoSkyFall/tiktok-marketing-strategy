"use client";

import { useRouter } from "next/navigation";

interface Analysis {
    id: string;
    urls: string[];
    keywords: Array<{ term: string; category: string; relevance: string }>;
    content_strategy: Array<{
        title: string;
        description: string;
        icon: string;
    }>;
    actionable_guidance: Array<{
        step: number;
        title: string;
        description: string;
    }>;
    channel_summary: string;
    created_at: string;
}

interface HistoryListProps {
    analyses: Analysis[];
}

export default function HistoryList({ analyses }: HistoryListProps) {
    const router = useRouter();

    const handleClick = (analysis: Analysis) => {
        // Store in sessionStorage and navigate to results
        sessionStorage.setItem(
            "analysisResult",
            JSON.stringify({
                keywords: analysis.keywords,
                contentStrategy: analysis.content_strategy,
                actionableGuidance: analysis.actionable_guidance,
                channelSummary: analysis.channel_summary,
            })
        );
        sessionStorage.setItem("analysisUrls", JSON.stringify(analysis.urls));
        router.push("/results");
    };

    if (analyses.length === 0) {
        return (
            <div className="empty-state animate-fade-in">
                <div className="empty-state__icon">📊</div>
                <h2 className="empty-state__title">Chưa có phân tích nào</h2>
                <p className="empty-state__description">
                    Hãy phân tích kênh TikTok đầu tiên để bắt đầu!
                </p>
                <button
                    className="btn btn--primary btn--lg"
                    onClick={() => router.push("/")}
                >
                    🚀 Phân Tích Ngay
                </button>
            </div>
        );
    }

    return (
        <div className="history-list">
            {analyses.map((analysis, index) => (
                <div
                    key={analysis.id}
                    className="card history-item animate-slide-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                    onClick={() => handleClick(analysis)}
                >
                    <div className="history-item__info">
                        <span className="history-item__date">
                            {new Date(analysis.created_at).toLocaleDateString("vi-VN", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </span>
                        <span className="history-item__urls">
                            {analysis.urls.length} video đã phân tích
                        </span>
                        {analysis.channel_summary && (
                            <p
                                style={{
                                    fontSize: "var(--font-size-sm)",
                                    color: "var(--text-secondary)",
                                    marginTop: "var(--space-xs)",
                                    lineHeight: 1.5,
                                }}
                            >
                                {analysis.channel_summary.length > 120
                                    ? analysis.channel_summary.slice(0, 120) + "..."
                                    : analysis.channel_summary}
                            </p>
                        )}
                        <div className="history-item__keywords">
                            {(analysis.keywords || []).slice(0, 5).map((kw, i) => (
                                <span key={i} className="tag tag--cyan" style={{ fontSize: "0.65rem" }}>
                                    {kw.term}
                                </span>
                            ))}
                            {(analysis.keywords || []).length > 5 && (
                                <span
                                    className="tag"
                                    style={{ fontSize: "0.65rem" }}
                                >
                                    +{analysis.keywords.length - 5}
                                </span>
                            )}
                        </div>
                    </div>
                    <span className="history-item__arrow">→</span>
                </div>
            ))}
        </div>
    );
}
