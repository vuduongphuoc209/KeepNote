"use client";

import { FormEvent, useState } from "react";
import { login, register } from "@/services/auth.service";
import styles from "./AuthScreen.module.scss";

interface AuthScreenProps {
    onAuthenticated: () => void;
}

export default function AuthScreen({ onAuthenticated }: AuthScreenProps) {
    const [mode, setMode] = useState<"login" | "register">("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);
        setSubmitting(true);

        try {
            if (mode === "register") {
                await register(name, email, password);
            } else {
                await login(email, password);
            }

            onAuthenticated();
        } catch (requestError) {
            const response = (
                requestError as {
                    response?: { data?: { message?: string } };
                }
            ).response;
            setError(response?.data?.message || "Không thể xác thực.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className={styles.authPage}>
            <form className={styles.card} onSubmit={handleSubmit}>
                <div>
                    <p className={styles.brand}>NotesKeep</p>
                    <h1>
                        {mode === "login"
                            ? "Đăng nhập"
                            : "Tạo tài khoản"}
                    </h1>
                </div>

                {mode === "register" && (
                    <label>
                        Tên
                        <input
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            minLength={2}
                            maxLength={100}
                            required
                        />
                    </label>
                )}

                <label>
                    Email
                    <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        maxLength={254}
                        required
                    />
                </label>

                <label>
                    Mật khẩu
                    <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        minLength={mode === "register" ? 8 : 1}
                        maxLength={128}
                        required
                    />
                </label>

                {error && <p className={styles.error}>{error}</p>}

                <button type="submit" disabled={submitting}>
                    {submitting
                        ? "Đang xử lý..."
                        : mode === "login"
                          ? "Đăng nhập"
                          : "Đăng ký"}
                </button>

                <button
                    type="button"
                    className={styles.switchMode}
                    onClick={() =>
                        setMode((current) =>
                            current === "login" ? "register" : "login",
                        )
                    }
                >
                    {mode === "login"
                        ? "Chưa có tài khoản? Đăng ký"
                        : "Đã có tài khoản? Đăng nhập"}
                </button>
            </form>
        </main>
    );
}
