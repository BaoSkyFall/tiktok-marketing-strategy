"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { AnalysisResult } from "@/lib/gemini";

const TAG_COLORS = ["cyan", "purple", "pink", "green"] as const;

function getTagColor(index: number) {
    return TAG_COLORS[index % TAG_COLORS.length];
}

export default function ResultsPage() {
    const router = useRouter();
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [urls, setUrls] = useState<string[]>([]);

    useEffect(() => {
        const storedResult = sessionStorage.getItem("analysisResult");
        const storedUrls = sessionStorage.getItem("analysisUrls");

        if (!storedResult) {
            router.push("/");
            return;
        }

        setResult(JSON.parse(storedResult));
        setUrls(storedUrls ? JSON.parse(storedUrls) : []);
    }, [router]);

    if (!result) {
        return (
            <div className="loading-overlay" style={{ minHeight: "60vh" }}>
                <div className="spinner spinner--lg" />
            </div>
        );
    }

    return (
        <div className="results">
            <div className="container">
                {/* Header */}
                <div className="results__header animate-fade-in">
                    <h1 className="results__title">
                        Kết Quả <span className="gradient-text">Phân Tích</span>
                    </h1>
                    <p className="results__subtitle">
                        {result.channelSummary}
                    </p>
                    <div
                        style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "var(--space-sm)",
                            justifyContent: "center",
                            marginTop: "var(--space-lg)",
                        }}
                    >
                        {urls.map((url, i) => (
                            <a
                                key={i}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="tag tag--cyan"
                                style={{ textDecoration: "none" }}
                            >
                                🔗 Video {i + 1}
                            </a>
                        ))}
                    </div>
                </div>

                {/* Section 1: Keywords */}
                <section className="results__section">
                    <div className="results__section-header">
                        <div className="results__section-icon results__section-icon--cyan">
                            🎯
                        </div>
                        <div>
                            <h2 className="results__section-title">Từ Khóa Chính</h2>
                            <p className="results__section-subtitle">
                                Các thuật ngữ SEO và chủ đề mà kênh đang target
                            </p>
                        </div>
                    </div>
                    <div className="keywords-grid">
                        {result.keywords.map((kw, index) => (
                            <span
                                key={index}
                                className={`tag tag--${getTagColor(index)}`}
                                title={`Danh mục: ${kw.category} | Độ liên quan: ${kw.relevance}`}
                            >
                                {kw.term}
                            </span>
                        ))}
                    </div>
                </section>

                {/* Section 2: Content Strategy */}
                <section className="results__section">
                    <div className="results__section-header">
                        <div className="results__section-icon results__section-icon--purple">
                            📊
                        </div>
                        <div>
                            <h2 className="results__section-title">Chiến Lược Nội Dung</h2>
                            <p className="results__section-subtitle">
                                Những yếu tố giúp video thu hút và lan tỏa
                            </p>
                        </div>
                    </div>
                    <div className="strategy-grid">
                        {result.contentStrategy.map((strategy, index) => (
                            <div key={index} className="card card--glow strategy-card">
                                <h3 className="strategy-card__title">
                                    <span>{strategy.icon}</span>
                                    {strategy.title}
                                </h3>
                                <p className="strategy-card__description">
                                    {strategy.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Section 3: Actionable Blueprint */}
                <section className="results__section">
                    <div className="results__section-header">
                        <div className="results__section-icon results__section-icon--pink">
                            🗺️
                        </div>
                        <div>
                            <h2 className="results__section-title">Kế Hoạch Hành Động</h2>
                            <p className="results__section-subtitle">
                                Blueprint từng bước để xây dựng kênh tương tự
                            </p>
                        </div>
                    </div>
                    <div className="blueprint-list">
                        {result.actionableGuidance.map((step, index) => (
                            <div key={index} className="card blueprint-step">
                                <div className="blueprint-step__number">{step.step}</div>
                                <div className="blueprint-step__content">
                                    <h3 className="blueprint-step__title">{step.title}</h3>
                                    <p className="blueprint-step__description">
                                        {step.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Actions */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: "var(--space-md)",
                        marginTop: "var(--space-2xl)",
                    }}
                    className="animate-fade-in"
                >
                    <button
                        className="btn btn--secondary btn--lg"
                        onClick={() => router.push("/")}
                    >
                        ← Phân Tích Mới
                    </button>
                    <button
                        className="btn btn--primary btn--lg"
                        onClick={() => router.push("/history")}
                    >
                        📋 Xem Lịch Sử
                    </button>
                </div>
            </div>
        </div>
    );
}
