"use client";

import { Search, Bell, Sun, Moon, LogOut } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";

import styles from "./Header.module.scss";

interface HeaderProps {
    search: string;
    onSearchChange: (value: string) => void;
    userName: string;
    onLogout: () => void;
}

export default function Header({
    search,
    onSearchChange,
    userName,
    onLogout,
}: HeaderProps) {
    const { theme, toggleTheme } = useTheme();

    return (
        <header className={styles.header}>
            <div className={styles.heading}>
                <span>Workspace / Notes</span>
                <h1>KeepNoteS</h1>
            </div>

            <div className={styles.actions}>
                <div className={styles.searchBox}>
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search your notes..."
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                    />

                    <kbd>⌘ K</kbd>
                </div>

                <button
                    className={styles.iconButton}
                    aria-label={
                        theme === "dark"
                            ? "Chuyển sang light mode"
                            : "Chuyển sang dark mode"
                    }
                    title={
                        theme === "dark"
                            ? "Chuyển sang light mode"
                            : "Chuyển sang dark mode"
                    }
                    onClick={toggleTheme}
                >
                    {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
                </button>

                <button
                    className={styles.iconButton}
                    aria-label="Notifications"
                    title="Notifications"
                >
                    <Bell size={19} />
                </button>

                <button
                    className={styles.iconButton}
                    aria-label="Đăng xuất"
                    title={`Đăng xuất ${userName}`}
                    onClick={onLogout}
                >
                    <LogOut size={19} />
                </button>
            </div>
        </header>
    );
}
