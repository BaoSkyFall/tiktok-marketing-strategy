"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { login, signup } from "./actions";

export default function LoginForm() {
    const searchParams = useSearchParams();
    const [isSignUp, setIsSignUp] = useState(
        searchParams.get("mode") === "signup"
    );
    const error = searchParams.get("error");
    const message = searchParams.get("message");

    return (
        <div className="auth-page">
            <div className="card auth-card animate-scale-in">
                <h1 className="auth-card__title">
                    {isSignUp ? "Tạo Tài Khoản" : "Đăng Nhập"}
                </h1>
                <p className="auth-card__subtitle">
                    {isSignUp
                        ? "Đăng ký để lưu lịch sử phân tích"
                        : "Đăng nhập để xem lịch sử phân tích của bạn"}
                </p>

                {error && <div className="auth-form__error">{error}</div>}

                {message && (
                    <div
                        className="auth-form__error"
                        style={{
                            background: "rgba(16, 185, 129, 0.1)",
                            borderColor: "rgba(16, 185, 129, 0.2)",
                            color: "#6ee7b7",
                        }}
                    >
                        {message}
                    </div>
                )}

                <form
                    className="auth-form"
                    action={isSignUp ? signup : login}
                >
                    <div className="input-group">
                        <label htmlFor="email" className="input-group__label">
                            Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            id="email"
                            className="input"
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password" className="input-group__label">
                            Mật Khẩu
                        </label>
                        <input
                            type="password"
                            name="password"
                            id="password"
                            className="input"
                            placeholder="••••••••"
                            required
                            minLength={6}
                        />
                    </div>

                    <button type="submit" className="btn btn--primary btn--lg">
                        {isSignUp ? "Đăng Ký" : "Đăng Nhập"}
                    </button>

                    <p className="auth-form__footer">
                        {isSignUp ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
                        <button
                            type="button"
                            className="auth-form__link"
                            onClick={() => setIsSignUp(!isSignUp)}
                            style={{ background: "none", border: "none", cursor: "pointer" }}
                        >
                            {isSignUp ? "Đăng Nhập" : "Đăng Ký"}
                        </button>
                    </p>
                </form>
            </div>
        </div>
    );
}
