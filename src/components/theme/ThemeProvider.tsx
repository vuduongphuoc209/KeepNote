"use client";

import {
    createContext,
    ReactNode,
    useContext,
    useSyncExternalStore,
} from "react";

type Theme = "light" | "dark";

interface ThemeContextValue {
    theme: Theme;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
    theme: "light",
    toggleTheme: () => undefined,
});

const subscribeToTheme = (onChange: () => void) => {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
};

const getThemeSnapshot = (): Theme =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";

const getServerThemeSnapshot = (): Theme => "light";

export const useTheme = () => useContext(ThemeContext);

export default function ThemeProvider({ children }: { children: ReactNode }) {
    const theme = useSyncExternalStore(
        subscribeToTheme,
        getThemeSnapshot,
        getServerThemeSnapshot,
    );

    const toggleTheme = () => {
        const next = theme === "light" ? "dark" : "light";
        document.documentElement.dataset.theme = next;
        window.localStorage.setItem("theme", next);
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}
