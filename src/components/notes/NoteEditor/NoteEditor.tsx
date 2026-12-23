"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    X,
    Pin,
    Star,
    Trash2,
    Plus,
    Palette,
    RotateCcw,
    Tag,
} from "lucide-react";
import { Note, NoteFormData } from "@/types/note.type";
import { useAutoSave } from "@/hooks/useAutoSave";
import SaveStatus from "../SaveStatus/SaveStatus";
import styles from "./NoteEditor.module.scss";

interface NoteEditorProps {
    note: Note | null;
    onClose: () => void;
    onSave: (data: NoteFormData) => Promise<boolean>;
    onDelete: (id: string) => void | Promise<void>;
    onRestore: (id: string) => void | Promise<void>;
}

const COLORS = [
    "#FFFFFF",
    "#FFF3D9",
    "#E8F1FF",
    "#FCE8EF",
    "#E7F6EC",
    "#F0EAFE",
    "#FFE9D9",
    "#E5F5F5",
];

export default function NoteEditor({
    note,
    onClose,
    onSave,
    onDelete,
    onRestore,
}: NoteEditorProps) {
    // ==========================================
    // 1. LOCAL STATE
    // ==========================================

    const [title, setTitle] = useState(note?.title ?? "");
    const [content, setContent] = useState(note?.content ?? "");
    const [color, setColor] = useState(note?.color ?? "#FFFFFF");
    const [tags, setTags] = useState<string[]>(note?.tags ?? []);
    const [tagInput, setTagInput] = useState("");
    const [isPinned, setIsPinned] = useState(note?.isPinned ?? false);
    const [isFavorite, setIsFavorite] = useState(note?.isFavorite ?? false);
    const [showColors, setShowColors] = useState(false);
    const [showTags, setShowTags] = useState(false);
    const isTrash = note?.isDeleted ?? false;
    const noteId = note?._id;
    const noteIsDeleted = note?.isDeleted ?? false;

    // ==========================================
    // 2. AUTO SAVE PAYLOAD
    // ==========================================

    const draft = useMemo<NoteFormData>(
        () => ({
            title,
            content,
            color,
            tags,
            isPinned,
            isFavorite,
        }),
        [title, content, color, tags, isPinned, isFavorite],
    );

    // ==========================================
    // 3. SAVE FUNCTION
    // ==========================================

    const saveNote = useCallback(
        async (data: NoteFormData): Promise<boolean> => {
            if (!noteId || noteIsDeleted) {
                return false;
            }

            return onSave({
                ...data,
                title: data.title.trim() || "Untitled",
            });
        },
        [noteId, noteIsDeleted, onSave],
    );

    // ==========================================
    // 4. AUTO SAVE
    // ==========================================

    const { status, retry, flush } = useAutoSave<NoteFormData>({
        value: draft,
        onSave: saveNote,
        delay: 800,
        enabled: !!note && !isTrash,
    });

    // ==========================================
    // 5. CLOSE / DONE
    // ==========================================

    // Đóng editor chỉ khi dữ liệu đã được lưu.
    const handleClose = useCallback(async () => {
        if (!isTrash) {
            const success = await flush();

            if (!success) {
                return;
            }
        }

        onClose();
    }, [flush, isTrash, onClose]);

    // ==========================================
    // 6. KEYBOARD EVENTS
    // ==========================================

    useEffect(() => {
        if (!noteId) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                void handleClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [noteId, handleClose]);

    // ==========================================
    // 7. TAG MANAGEMENT
    // ==========================================

    const handleAddTag = () => {
        const value = tagInput.trim();

        if (!value) return;

        const existed = tags.some(
            (tag) => tag.toLowerCase() === value.toLowerCase(),
        );

        if (!existed) {
            setTags((previous) => [...previous, value]);
        }

        setTagInput("");
    };

    const handleRemoveTag = (tag: string) => {
        setTags((previous) => previous.filter((item) => item !== tag));
    };

    // ==========================================
    // 8. RENDER
    // ==========================================

    if (!note) return null;

    return (
        <div
            className={styles.overlay}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    void handleClose();
                }
            }}
        >
            <div
                className={styles.modal}
                style={{ backgroundColor: color }}
                role="dialog"
                aria-modal="true"
                aria-label={isTrash ? "Trashed note" : "Note editor"}
            >
                <div className={styles.header}>
                    <input
                        id="note-editor-title"
                        className={styles.titleInput}
                        aria-label="Note title"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Title"
                        maxLength={200}
                        disabled={isTrash}
                    />

                    {!isTrash && (
                        <button
                            type="button"
                            className={`${styles.iconButton} ${
                                isPinned ? styles.activeAction : ""
                            }`}
                            onClick={() =>
                                setIsPinned((previous) => !previous)
                            }
                            aria-label={isPinned ? "Unpin note" : "Pin note"}
                            aria-pressed={isPinned}
                        >
                            <Pin size={20} />
                        </button>
                    )}
                </div>

                <div className={styles.editor}>
                    <textarea
                        id="note-content"
                        className={styles.contentInput}
                        aria-label="Note content"
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                        placeholder="Take a note..."
                        disabled={isTrash}
                    />

                    {(tags.length > 0 || showTags) && (
                        <div className={styles.tagPanel}>
                            <div className={styles.tagList}>
                                {tags.map((tag) => (
                                    <span key={tag} className={styles.tag}>
                                        {tag}
                                        {!isTrash && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveTag(tag)
                                                }
                                                aria-label={`Remove ${tag}`}
                                            >
                                                <X size={12} />
                                            </button>
                                        )}
                                    </span>
                                ))}
                            </div>

                            {!isTrash && showTags && (
                                <form
                                    className={styles.tagForm}
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        handleAddTag();
                                    }}
                                >
                                    <input
                                        value={tagInput}
                                        onChange={(event) =>
                                            setTagInput(event.target.value)
                                        }
                                        placeholder="Add a tag"
                                        aria-label="New tag"
                                    />
                                    <button type="submit" aria-label="Add tag">
                                        <Plus size={16} />
                                    </button>
                                </form>
                            )}
                        </div>
                    )}

                    {showColors && !isTrash && (
                        <div className={styles.colorPicker}>
                            {COLORS.map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    className={`${styles.colorItem} ${
                                        color === item
                                            ? styles.selectedColor
                                            : ""
                                    }`}
                                    style={{ backgroundColor: item }}
                                    onClick={() => setColor(item)}
                                    aria-label={`Select color ${item}`}
                                    aria-pressed={color === item}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className={styles.footer}>
                    {!isTrash ? (
                        <>
                            <div className={styles.toolbar}>
                                <button
                                    type="button"
                                    className={`${styles.iconButton} ${
                                        showColors ? styles.activeAction : ""
                                    }`}
                                    onClick={() =>
                                        setShowColors((previous) => !previous)
                                    }
                                    aria-label="Choose note color"
                                    aria-expanded={showColors}
                                >
                                    <Palette size={20} />
                                </button>

                                <button
                                    type="button"
                                    className={`${styles.iconButton} ${
                                        showTags ? styles.activeAction : ""
                                    }`}
                                    onClick={() =>
                                        setShowTags((previous) => !previous)
                                    }
                                    aria-label="Edit tags"
                                    aria-expanded={showTags}
                                >
                                    <Tag size={19} />
                                </button>

                                <button
                                    type="button"
                                    className={`${styles.iconButton} ${
                                        isFavorite ? styles.activeAction : ""
                                    }`}
                                    onClick={() =>
                                        setIsFavorite((previous) => !previous)
                                    }
                                    aria-label={
                                        isFavorite
                                            ? "Remove from favorites"
                                            : "Add to favorites"
                                    }
                                    aria-pressed={isFavorite}
                                >
                                    <Star
                                        size={19}
                                        fill={
                                            isFavorite ? "currentColor" : "none"
                                        }
                                    />
                                </button>

                                <button
                                    type="button"
                                    className={`${styles.iconButton} ${styles.deleteButton}`}
                                    onClick={() => onDelete(note._id)}
                                    aria-label="Move note to trash"
                                >
                                    <Trash2 size={19} />
                                </button>
                            </div>

                            <div className={styles.rightActions}>
                                <SaveStatus status={status} onRetry={retry} />
                                <button
                                    type="button"
                                    className={styles.closeButton}
                                    onClick={() => void handleClose()}
                                >
                                    Close
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className={styles.rightActions}>
                            <button
                                type="button"
                                className={styles.cancelButton}
                                onClick={() => onDelete(note._id)}
                            >
                                Delete permanently
                            </button>

                            <button
                                type="button"
                                className={styles.saveButton}
                                onClick={() => onRestore(note._id)}
                            >
                                <RotateCcw size={16} />
                                Restore Note
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
