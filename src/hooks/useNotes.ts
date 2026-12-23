"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
    Note,
    NoteFilter,
    Pagination,
    UpdateNotePayload,
} from "@/types/note.type";

import {
    getNotes,
    createNote,
    updateNote,
    trashNote,
    restoreNote,
    archiveNote,
    permanentlyDeleteNote,
} from "@/services/note.service";

const PAGE_SIZE = 4;
const SEARCH_DEBOUNCE = 300;

const DEFAULT_PAGINATION: Pagination = {
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
};

export const useNotes = (enabled = true) => {
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [pagination, setPagination] =
        useState<Pagination>(DEFAULT_PAGINATION);

    const [activeFilter, setActiveFilterState] = useState<NoteFilter>("all");

    const [search, setSearchState] = useState("");
    const [page, setPageState] = useState(1);

    const requestIdRef = useRef(0);

    const fetchNotes = useCallback(async () => {
        if (!enabled) return;

        const requestId = ++requestIdRef.current;

        try {
            setLoading(true);
            setError(null);

            const result = await getNotes({
                page,
                limit: PAGE_SIZE,
                search: search.trim() || undefined,
                status: activeFilter,
                sortBy: "updatedAt",
                order: "desc",
            });

            if (requestId !== requestIdRef.current) return;

            setNotes(result.notes);
            setPagination(result.pagination);

            if (
                result.pagination.totalPages > 0 &&
                page > result.pagination.totalPages
            ) {
                setPageState(result.pagination.totalPages);
            }
        } catch {
            if (requestId !== requestIdRef.current) return;

            setError("Không thể tải danh sách ghi chú.");
        } finally {
            if (requestId === requestIdRef.current) {
                setLoading(false);
            }
        }
    }, [page, search, activeFilter, enabled]);

    useEffect(() => {
        if (!enabled) {
            return;
        }

        const timer = setTimeout(() => {
            void fetchNotes();
        }, SEARCH_DEBOUNCE);

        return () => {
            clearTimeout(timer);
            requestIdRef.current += 1;
        };
    }, [fetchNotes, enabled]);

    const setActiveFilter = useCallback((filter: NoteFilter) => {
        setActiveFilterState(filter);
        setPageState(1);
    }, []);

    const setSearch = useCallback((value: string) => {
        setSearchState(value);
        setPageState(1);
    }, []);

    const setPage = useCallback(
        (nextPage: number) => {
            const maxPage = Math.max(1, pagination.totalPages);
            setPageState(Math.min(Math.max(1, Math.floor(nextPage)), maxPage));
        },
        [pagination.totalPages],
    );

    const decreaseTotal = useCallback(() => {
        setPagination((previous) => {
            const total = Math.max(0, previous.total - 1);
            const totalPages = Math.ceil(total / PAGE_SIZE);

            return {
                ...previous,
                total,
                totalPages,
                hasNextPage: previous.page < totalPages,
                hasPreviousPage: previous.page > 1,
            };
        });
    }, []);

    const addNote = async (): Promise<Note | null> => {
        try {
            setError(null);

            const note = await createNote({
                title: "Untitled",
                content: "",
                color: "#FFFFFF",
                tags: [],
                isPinned: false,
                isFavorite: false,
            });

            setPageState(1);

            if (activeFilter === "all" && !search.trim()) {
                setNotes((previous) => [
                    note,
                    ...previous.filter((item) => item._id !== note._id),
                ]);

                setPagination((previous) => ({
                    ...previous,
                    total: previous.total + 1,
                }));
            }

            return note;
        } catch {
            setError("Không thể tạo ghi chú.");
            return null;
        }
    };

    const editNote = async (
        id: string,
        data: UpdateNotePayload,
    ): Promise<Note | null> => {
        try {
            setError(null);

            const updatedNote = await updateNote(id, data);

            setNotes((previous) =>
                previous.map((note) => (note._id === id ? updatedNote : note)),
            );

            return updatedNote;
        } catch {
            setError("Không thể cập nhật ghi chú.");
            return null;
        }
    };

    const toggleFavorite = async (note: Note): Promise<boolean> => {
        try {
            setError(null);

            const updatedNote = await updateNote(note._id, {
                isFavorite: !note.isFavorite,
            });

            const shouldRemove =
                activeFilter === "favorites" && !updatedNote.isFavorite;

            if (shouldRemove) {
                setNotes((previous) =>
                    previous.filter((item) => item._id !== note._id),
                );
                decreaseTotal();
            } else {
                setNotes((previous) =>
                    previous.map((item) =>
                        item._id === note._id ? updatedNote : item,
                    ),
                );
            }

            return true;
        } catch {
            setError("Không thể cập nhật yêu thích.");
            return false;
        }
    };

    const togglePin = async (note: Note): Promise<boolean> => {
        try {
            setError(null);

            const updatedNote = await updateNote(note._id, {
                isPinned: !note.isPinned,
            });

            setNotes((previous) =>
                previous.map((item) =>
                    item._id === note._id ? updatedNote : item,
                ),
            );

            return true;
        } catch {
            setError("Không thể ghim ghi chú.");
            return false;
        }
    };

    const archiveNoteById = async (id: string): Promise<boolean> => {
        try {
            setError(null);

            const updatedNote = await archiveNote(id);

            const shouldRemove =
                activeFilter === "all" ||
                (activeFilter === "favorites" && updatedNote.isArchived);

            if (shouldRemove) {
                setNotes((previous) =>
                    previous.filter((item) => item._id !== id),
                );
                decreaseTotal();
            } else {
                setNotes((previous) =>
                    previous.map((item) =>
                        item._id === id ? updatedNote : item,
                    ),
                );
            }

            return true;
        } catch {
            setError("Không thể lưu trữ ghi chú.");
            return false;
        }
    };

    const deleteNote = async (id: string): Promise<boolean> => {
        try {
            setError(null);

            if (activeFilter === "trash") {
                await permanentlyDeleteNote(id);
            } else {
                await trashNote(id);
            }

            setNotes((previous) => previous.filter((item) => item._id !== id));

            decreaseTotal();

            return true;
        } catch {
            setError("Không thể xóa ghi chú.");
            return false;
        }
    };

    const recoverNote = async (id: string): Promise<boolean> => {
        try {
            setError(null);

            await restoreNote(id);

            setNotes((previous) => previous.filter((item) => item._id !== id));

            decreaseTotal();

            return true;
        } catch {
            setError("Không thể khôi phục ghi chú.");
            return false;
        }
    };

    return {
        notes,
        loading,
        error,
        pagination,

        activeFilter,
        setActiveFilter,

        search,
        setSearch,

        page,
        setPage,

        fetchNotes,
        addNote,
        editNote,
        deleteNote,
        recoverNote,
        toggleFavorite,
        togglePin,
        archiveNoteById,
    };
};
