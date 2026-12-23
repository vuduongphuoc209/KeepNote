export type NoteFilter = "all" | "favorites" | "archived" | "trash";

export interface Note {
    _id: string;

    title: string;
    content: string;
    color: string;
    tags: string[];

    isPinned: boolean;
    isFavorite: boolean;
    isArchived: boolean;
    isDeleted: boolean;

    createdAt: string;
    updatedAt: string;
}

export type NoteFormData = Pick<
    Note,
    "title" | "content" | "color" | "tags" | "isPinned" | "isFavorite"
>;

export interface CreateNotePayload {
    title: string;
    content: string;
    color: string;
    tags: string[];
    isPinned: boolean;
    isFavorite: boolean;
}

export type UpdateNotePayload = Partial<CreateNotePayload>;

export interface NoteQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: NoteFilter;
    sortBy?: "createdAt" | "updatedAt" | "title";
    order?: "asc" | "desc";
}

export interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    meta?: Pagination;
}
