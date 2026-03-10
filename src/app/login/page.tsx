import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className="auth-page">
                    <div className="card auth-card" style={{ textAlign: "center" }}>
                        <div className="spinner" style={{ margin: "2rem auto" }} />
                    </div>
                </div>
            }
        >
            <LoginForm />
        </Suspense>
    );
}
