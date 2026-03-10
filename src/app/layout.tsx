import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TikTok Strategy Analyzer — Reverse-Engineer Viral TikTok Channels",
  description:
    "Paste TikTok video links and let AI analyze the content strategy, extract keywords, and generate an actionable growth blueprint for your channel.",
  keywords: ["TikTok", "marketing", "strategy", "AI", "content analysis", "Gemini"],
  openGraph: {
    title: "TikTok Strategy Analyzer",
    description: "AI-powered TikTok channel analysis tool",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="header">
          <div className="container">
            <a href="/" className="header__logo">
              <span className="header__logo-icon">🚀</span>
              <span className="gradient-text">TikAnalyzer</span>
            </a>
            <nav className="header__nav">
              <a href="/" className="header__link">
                Phân Tích
              </a>
              <a href="/history" className="header__link">
                Lịch Sử
              </a>
              <a href="/login" className="btn btn--secondary btn--sm">
                Đăng Nhập
              </a>
            </nav>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
