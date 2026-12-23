"use client";

import { useEffect, useRef, useState } from "react";

import {
    Pin,
    Star,
    MoreHorizontal,
    Clock,
    Archive,
    RotateCcw,
    Trash2,
} from "lucide-react";

import { Note, NoteFilter } from "@/types/note.type";
import styles from "./NoteCard.module.scss";

interface NoteCardProps {
    note: Note;
    activeFilter: NoteFilter;
    onClick: () => void;
    onToggleFavorite: () => void;
    onTogglePin: () => void;
    onArchive: () => void;
    onRestore: () => void;
    onDelete: () => void;
}

export default function NoteCard({
    note,
    activeFilter,
    onClick,
    onToggleFavorite,
    onTogglePin,
    onArchive,
    onRestore,
    onDelete,
}: NoteCardProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const formattedDate = new Date(note.updatedAt).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

    const isTrash = activeFilter === "trash";
    const isArchived = activeFilter === "archived";

    useEffect(() => {
        if (!menuOpen) return;

        const handlePointerDown = (event: PointerEvent) => {
            if (
                event.target instanceof Node &&
                !menuRef.current?.contains(event.target)
            ) {
                setMenuOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [menuOpen]);

    const handleAction = (callback: () => void) => {
        setMenuOpen(false);
        callback();
    };

    return (
        <article
            className={styles.card}
            style={{ backgroundColor: note.color }}
            onClick={onClick}
        >
            <div className={styles.top}>
                <div className={styles.topActions}>
                    {note.isPinned && !isTrash && (
                        <span className={styles.pin}>
                            <Pin size={14} />
                            Pinned
                        </span>
                    )}
                </div>

                {!isTrash && (
                    <button
                        type="button"
                        className={`${styles.iconButton} ${
                            note.isFavorite ? styles.activeAction : ""
                        }`}
                        aria-label="Toggle favorite"
                        aria-pressed={note.isFavorite}
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite();
                        }}
                    >
                        <Star
                            size={18}
                            fill={note.isFavorite ? "currentColor" : "none"}
                        />
                    </button>
                )}
            </div>

            <div className={styles.content}>
                <h3>{note.title}</h3>
                <p>{note.content}</p>
            </div>

            <div className={styles.tags}>
                {note.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                ))}
            </div>

            <div className={styles.footer}>
                <span>
                    <Clock size={13} />
                    {formattedDate}
                </span>

                <div
                    ref={menuRef}
                    className={styles.menuWrapper}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        type="button"
                        className={styles.iconButton}
                        aria-label="More options"
                        aria-expanded={menuOpen}
                        aria-haspopup="menu"
                        onClick={() => setMenuOpen((previous) => !previous)}
                    >
                        <MoreHorizontal size={19} />
                    </button>

                    {menuOpen && (
                        <div className={styles.dropdown} role="menu">
                            {isTrash ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => handleAction(onRestore)}
                                    >
                                        <RotateCcw size={15} />
                                        Restore
                                    </button>

                                    <button
                                        type="button"
                                        className={styles.dangerAction}
                                        onClick={() => handleAction(onDelete)}
                                    >
                                        <Trash2 size={15} />
                                        Delete permanently
                                    </button>
                                </>
                            ) : (
                                <>
                                    {!isArchived && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleAction(onTogglePin)
                                                }
                                            >
                                                <Pin size={15} />
                                                {note.isPinned
                                                    ? "Unpin"
                                                    : "Pin"}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleAction(onArchive)
                                                }
                                            >
                                                <Archive size={15} />
                                                Archive
                                            </button>
                                        </>
                                    )}

                                    <button
                                        type="button"
                                        className={styles.dangerAction}
                                        onClick={() => handleAction(onDelete)}
                                    >
                                        <Trash2 size={15} />
                                        Move to Trash
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
}
