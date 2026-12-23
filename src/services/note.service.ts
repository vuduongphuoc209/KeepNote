import api from "@/lib/axios";

import {
    Note,
    NoteQuery,
    ApiResponse,
    Pagination,
    CreateNotePayload,
    UpdateNotePayload,
} from "@/types/note.type";

// GET NOTES
export const getNotes = async (
    params: NoteQuery = {},
): Promise<{
    notes: Note[];
    pagination: Pagination;
}> => {
    const response = await api.get<ApiResponse<Note[]>>("/notes", { params });

    return {
        notes: response.data.data,
        pagination: response.data.meta!,
    };
};

// GET NOTE DETAIL
export const getNoteById = async (id: string): Promise<Note> => {
    const response = await api.get<ApiResponse<Note>>(`/notes/${id}`);

    return response.data.data;
};

// CREATE NOTE
export const createNote = async (payload: CreateNotePayload): Promise<Note> => {
    const response = await api.post<ApiResponse<Note>>("/notes", payload);

    return response.data.data;
};

// UPDATE NOTE
export const updateNote = async (
    id: string,
    payload: UpdateNotePayload,
): Promise<Note> => {
    const response = await api.patch<ApiResponse<Note>>(
        `/notes/${id}`,
        payload,
    );

    return response.data.data;
};

// MOVE NOTE TO TRASH
export const trashNote = async (id: string): Promise<Note> => {
    const response = await api.patch<ApiResponse<Note>>(`/notes/${id}/trash`);

    return response.data.data;
};

// RESTORE NOTE
export const restoreNote = async (id: string): Promise<Note> => {
    const response = await api.patch<ApiResponse<Note>>(`/notes/${id}/restore`);

    return response.data.data;
};

// ARCHIVE NOTE
export const archiveNote = async (id: string): Promise<Note> => {
    const response = await api.patch<ApiResponse<Note>>(`/notes/${id}/archive`);

    return response.data.data;
};

// PERMANENT DELETE
export const permanentlyDeleteNote = async (id: string): Promise<void> => {
    await api.delete<ApiResponse<null>>(`/notes/${id}`);
};
