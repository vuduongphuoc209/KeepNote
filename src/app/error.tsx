"use client";

export default function ErrorPage({
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <main>
            <h2>Đã xảy ra lỗi không mong muốn.</h2>
            <button type="button" onClick={reset}>
                Thử lại
            </button>
        </main>
    );
}
