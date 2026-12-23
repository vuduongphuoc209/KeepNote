"use client";

import { useEffect, useState } from "react";
import { Image as ImageIcon, ListTodo, Pencil } from "lucide-react";

import Sidebar from "@/components/layout/Sidebar/Sidebar";
import Header from "@/components/layout/Header/Header";
import NoteList from "@/components/notes/NoteList/NoteList";
import NoteEditor from "@/components/notes/NoteEditor/NoteEditor";
import AuthScreen from "@/components/auth/AuthScreen";

import { useNotes } from "@/hooks/useNotes";
import { Note, NoteFormData } from "@/types/note.type";
import {
    getCurrentUser,
    hasStoredSession,
    logout,
} from "@/services/auth.service";
import { clearAuthStorage } from "@/lib/axios";

import styles from "./page.module.scss";

export default function HomePage() {
    const [authenticated, setAuthenticated] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [userName, setUserName] = useState("");

    useEffect(() => {
        const handleLogout = () => {
            setAuthenticated(false);
            setUserName("");
        };

        window.addEventListener("auth:logout", handleLogout);

        return () => {
            window.removeEventListener("auth:logout", handleLogout);
        };
    }, []);

    useEffect(() => {
        if (!hasStoredSession()) {
            clearAuthStorage();
            queueMicrotask(() => setCheckingAuth(false));
            return;
        }

        void getCurrentUser()
            .then((user) => {
                setUserName(user.name);
                setAuthenticated(true);
            })
            .catch(() => {
                clearAuthStorage();
                setAuthenticated(false);
            })
            .finally(() => {
                setCheckingAuth(false);
            });
    }, []);

    const {
        notes,
        loading,
        error,
        pagination,
        page,
        setPage,
        fetchNotes,
        activeFilter,
        setActiveFilter,
        search,
        setSearch,
        addNote,
        editNote,
        deleteNote,
        recoverNote,
        toggleFavorite,
        togglePin,
        archiveNoteById,
    } = useNotes(authenticated);

    const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
    const [selectedNote, setSelectedNote] = useState<Note | null>(null);

    // Ưu tiên dữ liệu mới nhất trong danh sách.
    // Nếu note bị loại khỏi danh sách, giữ snapshot đang mở.
    const editingNote =
        notes.find((note) => note._id === editingNoteId) ?? selectedNote;

    const handleSelectNote = (note: Note) => {
        setSelectedNote(note);
        setEditingNoteId(note._id);
    };

    const handleCloseEditor = () => {
        setEditingNoteId(null);
        setSelectedNote(null);
    };

    const handleCreateNote = async () => {
        setActiveFilter("all");
        setSearch("");

        const note = await addNote();

        if (note) {
            setSelectedNote(note);
            setEditingNoteId(note._id);
        }
    };

    const handleSaveNote = async (data: NoteFormData): Promise<boolean> => {
        if (!editingNoteId) return false;

        const updated = await editNote(editingNoteId, data);

        if (updated) {
            setSelectedNote(updated);
        }

        return !!updated;
    };

    const handleDeleteNote = async (id: string) => {
        const success = await deleteNote(id);

        if (success && editingNoteId === id) {
            handleCloseEditor();
        }
    };

    const handleRestoreNote = async (id: string) => {
        const success = await recoverNote(id);

        if (success && editingNoteId === id) {
            handleCloseEditor();
        }
    };

    const handleToggleFavorite = async (id: string) => {
        const note = notes.find((item) => item._id === id);
        if (!note) return;

        await toggleFavorite(note);
    };

    const handleTogglePin = async (id: string) => {
        const note = notes.find((item) => item._id === id);
        if (!note) return;

        await togglePin(note);
    };

    const handleArchiveNote = async (id: string) => {
        await archiveNoteById(id);
    };

    const handleAuthenticated = async () => {
        try {
            const user = await getCurrentUser();
            setUserName(user.name);
        } finally {
            setAuthenticated(true);
            setCheckingAuth(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        setAuthenticated(false);
        setUserName("");
    };

    if (checkingAuth) {
        return <div className={styles.loading}>Đang xác thực...</div>;
    }

    if (!authenticated) {
        return <AuthScreen onAuthenticated={() => void handleAuthenticated()} />;
    }

    return (
        <div className={styles.dashboard}>
            <Sidebar
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
                onCreateNote={handleCreateNote}
                userName={userName}
            />

            <main className={styles.main}>
                <Header
                    search={search}
                    onSearchChange={setSearch}
                    userName={userName}
                    onLogout={() => void handleLogout()}
                />

                <section className={styles.noteSection}>
                    <div className={styles.sectionHeading}>
                        <div>
                            <h2>
                                {activeFilter === "all" && "All Notes"}
                                {activeFilter === "favorites" && "Favorites"}
                                {activeFilter === "archived" && "Archived"}
                                {activeFilter === "trash" && "Trash"}
                            </h2>

                            <p>You have {pagination.total} notes</p>
                        </div>

                    </div>

                    {activeFilter !== "trash" && (
                        <button
                            type="button"
                            className={styles.createNoteBar}
                            onClick={() => void handleCreateNote()}
                            aria-label="Create a note"
                        >
                            <span>Take a note...</span>
                            <span
                                className={styles.createNoteActions}
                                aria-hidden="true"
                            >
                                <ListTodo size={20} />
                                <Pencil size={19} />
                                <ImageIcon size={20} />
                            </span>
                        </button>
                    )}

                    {error && (
                        <div className={styles.error}>
                            {error}
                            <button onClick={() => void fetchNotes()}>
                                Retry
                            </button>
                        </div>
                    )}

                    {loading ? (
                        <div className={styles.loading}>Loading notes...</div>
                    ) : (
                        <NoteList
                            notes={notes}
                            activeFilter={activeFilter}
                            onSelect={handleSelectNote}
                            onToggleFavorite={handleToggleFavorite}
                            onTogglePin={handleTogglePin}
                            onArchive={handleArchiveNote}
                            onRestore={handleRestoreNote}
                            onDelete={handleDeleteNote}
                        />
                    )}

                    {pagination.totalPages > 1 && (
                        <div className={styles.pagination}>
                            <button
                                disabled={
                                    !pagination.hasPreviousPage || loading
                                }
                                onClick={() => setPage(page - 1)}
                            >
                                Previous
                            </button>

                            <span>
                                Page {pagination.page} of{" "}
                                {pagination.totalPages}
                            </span>

                            <button
                                disabled={!pagination.hasNextPage || loading}
                                onClick={() => setPage(page + 1)}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </section>
            </main>

            <NoteEditor
                key={editingNote?._id ?? "closed"}
                note={editingNote}
                onClose={handleCloseEditor}
                onSave={handleSaveNote}
                onDelete={handleDeleteNote}
                onRestore={handleRestoreNote}
            />
        </div>
    );
}
