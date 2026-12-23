import type { Metadata } from "next";
import ThemeProvider from "@/components/theme/ThemeProvider";
import "./globals.scss";

export const metadata: Metadata = {
    title: "NotesKeep - Your Personal Notes",
    description: "A simple and modern note-taking application.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="vi" suppressHydrationWarning>
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `
                            try {
                                const savedTheme = localStorage.getItem("theme");
                                const theme = savedTheme === "light" || savedTheme === "dark"
                                    ? savedTheme
                                    : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
                                document.documentElement.dataset.theme = theme;
                            } catch (_) {}
                        `,
                    }}
                />
            </head>
            <body>
                <ThemeProvider>{children}</ThemeProvider>
            </body>
        </html>
    );
}
