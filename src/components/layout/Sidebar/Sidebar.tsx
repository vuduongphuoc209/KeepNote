"use client";

import {
    BookOpen,
    Star,
    Archive,
    Trash2,
    Settings,
    Plus,
    Heart,
} from "lucide-react";

import { NoteFilter } from "@/types/note.type";
import styles from "./Sidebar.module.scss";

interface SidebarProps {
    activeFilter: NoteFilter;
    onFilterChange: (filter: NoteFilter) => void;
    onCreateNote: () => void;
    userName?: string;
}

const menuItems = [
    {
        label: "All Notes",
        value: "all" as NoteFilter,
        icon: BookOpen,
    },
    {
        label: "Favorites",
        value: "favorites" as NoteFilter,
        icon: Star,
    },
    {
        label: "Archived",
        value: "archived" as NoteFilter,
        icon: Archive,
    },
    {
        label: "Trash",
        value: "trash" as NoteFilter,
        icon: Trash2,
    },
];

export default function Sidebar({
    activeFilter,
    onFilterChange,
    onCreateNote,
    userName = "My Account",
}: SidebarProps) {
    const initials =
        userName
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join("") || "NK";

    return (
        <aside className={styles.sidebar}>
            <div className={styles.logo}>
                <div className={styles.logoIcon}>
                    <Heart size={22} />
                </div>

                <div className={styles.logoText}>
                    <strong>20906</strong>
                    <span>by duongphuoc 2026</span>
                </div>
            </div>

            <button className={styles.createButton} onClick={onCreateNote}>
                <Plus size={18} />
                Create Note
            </button>

            <div className={styles.menu}>
                <p className={styles.menuLabel}>WORKSPACE</p>

                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.value}
                            className={`${styles.menuItem} ${
                                activeFilter === item.value ? styles.active : ""
                            }`}
                            onClick={() => onFilterChange(item.value)}
                        >
                            <Icon size={18} />
                            <span>{item.label}</span>
                        </button>
                    );
                })}
            </div>

            <div className={styles.sidebarBottom}>
                <button className={styles.menuItem}>
                    <Settings size={18} />
                    <span>Settings</span>
                </button>

                <div className={styles.profile}>
                    <div className={styles.avatar}>{initials}</div>

                    <div className={styles.profileInfo}>
                        <strong>{userName}</strong>
                        <span>Personal Workspace</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}
