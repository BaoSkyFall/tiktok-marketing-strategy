"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AnalysisResult } from "@/lib/gemini";

const TIKTOK_URL_PATTERN = /^https?:\/\/(www\.|vm\.|vt\.)?tiktok\.com\/.+/i;

function validateUrl(url: string): string | null {
  if (!url.trim()) return null;
  if (!TIKTOK_URL_PATTERN.test(url.trim())) {
    return "URL TikTok không hợp lệ";
  }
  return null;
}

export default function HomePage() {
  const router = useRouter();
  const [urls, setUrls] = useState<string[]>([""]);
  const [errors, setErrors] = useState<(string | null)[]>([null]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [apiError, setApiError] = useState("");

  const addUrl = () => {
    if (urls.length < 5) {
      setUrls([...urls, ""]);
      setErrors([...errors, null]);
    }
  };

  const removeUrl = (index: number) => {
    if (urls.length > 1) {
      setUrls(urls.filter((_, i) => i !== index));
      setErrors(errors.filter((_, i) => i !== index));
    }
  };

  const updateUrl = (index: number, value: string) => {
    const newUrls = [...urls];
    newUrls[index] = value;
    setUrls(newUrls);

    const newErrors = [...errors];
    newErrors[index] = value.trim() ? validateUrl(value) : null;
    setErrors(newErrors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError("");

    // Validate all URLs
    const validUrls = urls.filter((url) => url.trim());
    if (validUrls.length === 0) {
      setApiError("Vui lòng nhập ít nhất 1 link TikTok");
      return;
    }

    const newErrors = urls.map((url) =>
      url.trim() ? validateUrl(url) : null
    );
    setErrors(newErrors);

    if (newErrors.some((err) => err !== null)) {
      return;
    }

    setIsAnalyzing(true);
    setProgress(10);
    setProgressText("Đang tải video...");

    try {
      // Simulate progress steps
      const progressSteps = [
        { pct: 20, text: "Đang tải video từ TikTok..." },
        { pct: 40, text: "Đang upload video lên AI..." },
        { pct: 60, text: "AI đang phân tích nội dung..." },
        { pct: 80, text: "Đang tạo báo cáo chiến lược..." },
      ];

      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          const nextStep = progressSteps.find((s) => s.pct > prev);
          if (nextStep) {
            setProgressText(nextStep.text);
            return nextStep.pct;
          }
          return prev;
        });
      }, 3000);

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls: validUrls }),
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Phân tích thất bại");
      }

      const result: AnalysisResult = await response.json();

      setProgress(100);
      setProgressText("Hoàn thành! Đang chuyển đến kết quả...");

      // Store result in sessionStorage for the results page
      sessionStorage.setItem("analysisResult", JSON.stringify(result));
      sessionStorage.setItem("analysisUrls", JSON.stringify(validUrls));

      setTimeout(() => {
        router.push("/results");
      }, 500);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "Đã xảy ra lỗi không xác định"
      );
      setIsAnalyzing(false);
      setProgress(0);
      setProgressText("");
    }
  };

  return (
    <div className="hero">
      <div className="container">
        {/* Badge */}
        <div className="animate-fade-in">
          <span className="hero__badge">
            <span className="hero__badge-dot" />
            Powered by Google Gemini AI
          </span>
        </div>

        {/* Title */}
        <h1 className="hero__title animate-slide-up">
          Phân Tích Chiến Lược{" "}
          <span className="gradient-text">Kênh TikTok</span>
        </h1>

        {/* Subtitle */}
        <p className="hero__subtitle animate-slide-up stagger-1">
          Dán link video TikTok và để AI phân tích nội dung, trích xuất từ khóa,
          và tạo bản kế hoạch tăng trưởng chi tiết cho kênh của bạn.
        </p>

        {/* Analysis Form */}
        {isAnalyzing ? (
          <div className="loading-overlay animate-fade-in">
            <div className="spinner spinner--lg" />
            <p className="loading-overlay__text">{progressText}</p>
            <div className="progress-bar">
              <div
                className="progress-bar__fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="link-form animate-slide-up stagger-2"
          >
            <div className="link-form__header">
              <span className="link-form__title">Video Links</span>
              <span className="link-form__count">
                {urls.length}/5 links
              </span>
            </div>

            {apiError && (
              <div className="auth-form__error" style={{ marginBottom: "1rem" }}>
                {apiError}
              </div>
            )}

            <div className="link-form__list">
              {urls.map((url, index) => (
                <div key={index} className="link-form__item">
                  <span className="link-form__item-number">
                    {index + 1}
                  </span>
                  <div className="link-form__input-wrapper">
                    <input
                      type="url"
                      className={`input ${errors[index] ? "input--error" : ""}`}
                      placeholder="https://www.tiktok.com/@user/video/1234567890"
                      value={url}
                      onChange={(e) => updateUrl(index, e.target.value)}
                      id={`tiktok-url-${index}`}
                    />
                    {errors[index] && (
                      <span className="input__error-text">
                        {errors[index]}
                      </span>
                    )}
                  </div>
                  {urls.length > 1 && (
                    <button
                      type="button"
                      className="link-form__remove-btn"
                      onClick={() => removeUrl(index)}
                      aria-label={`Xóa link ${index + 1}`}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="link-form__actions">
              <button
                type="button"
                className="link-form__add-btn"
                onClick={addUrl}
                disabled={urls.length >= 5}
              >
                + Thêm Link
              </button>
              <button
                type="submit"
                className="btn btn--primary btn--lg"
                style={{ marginLeft: "auto" }}
              >
                🚀 Phân Tích Ngay
              </button>
            </div>
          </form>
        )}

        {/* Features Section */}
        <div
          className="animate-slide-up stagger-3"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "var(--space-lg)",
            marginTop: "var(--space-4xl)",
            textAlign: "left",
          }}
        >
          <div className="card">
            <div style={{ fontSize: "1.5rem", marginBottom: "var(--space-md)" }}>
              🎯
            </div>
            <h3
              style={{
                fontSize: "var(--font-size-base)",
                fontWeight: 700,
                marginBottom: "var(--space-sm)",
              }}
            >
              Từ Khóa Chính
            </h3>
            <p
              style={{
                fontSize: "var(--font-size-sm)",
                color: "var(--text-secondary)",
              }}
            >
              Trích xuất các từ khóa SEO và hashtag mà kênh đang target.
            </p>
          </div>

          <div className="card">
            <div style={{ fontSize: "1.5rem", marginBottom: "var(--space-md)" }}>
              📊
            </div>
            <h3
              style={{
                fontSize: "var(--font-size-base)",
                fontWeight: 700,
                marginBottom: "var(--space-sm)",
              }}
            >
              Chiến Lược Nội Dung
            </h3>
            <p
              style={{
                fontSize: "var(--font-size-sm)",
                color: "var(--text-secondary)",
              }}
            >
              Phân tích hooks, nhịp độ, giọng điệu và phong cách chỉnh sửa.
            </p>
          </div>

          <div className="card">
            <div style={{ fontSize: "1.5rem", marginBottom: "var(--space-md)" }}>
              🗺️
            </div>
            <h3
              style={{
                fontSize: "var(--font-size-base)",
                fontWeight: 700,
                marginBottom: "var(--space-sm)",
              }}
            >
              Kế Hoạch Hành Động
            </h3>
            <p
              style={{
                fontSize: "var(--font-size-sm)",
                color: "var(--text-secondary)",
              }}
            >
              Blueprint từng bước để xây dựng kênh tương tự.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
