"use client";

import { Note, NoteFilter } from "@/types/note.type";
import NoteCard from "../NoteCard/NoteCard";
import styles from "./NoteList.module.scss";

interface NoteListProps {
    notes: Note[];
    activeFilter: NoteFilter;
    onSelect: (note: Note) => void;
    onToggleFavorite: (id: string) => void;
    onTogglePin: (id: string) => void;
    onArchive: (id: string) => void;
    onRestore: (id: string) => void;
    onDelete: (id: string) => void;
}

export default function NoteList({
    notes,
    activeFilter,
    onSelect,
    onToggleFavorite,
    onTogglePin,
    onArchive,
    onRestore,
    onDelete,
}: NoteListProps) {
    if (notes.length === 0) {
        return (
            <div className={styles.empty}>
                <h3>No notes found</h3>
                <p>Your notes will appear here.</p>
            </div>
        );
    }

    return (
        <div className={styles.grid}>
            {notes.map((note) => (
                <NoteCard
                    key={note._id}
                    note={note}
                    activeFilter={activeFilter}
                    onClick={() => onSelect(note)}
                    onToggleFavorite={() => onToggleFavorite(note._id)}
                    onTogglePin={() => onTogglePin(note._id)}
                    onArchive={() => onArchive(note._id)}
                    onRestore={() => onRestore(note._id)}
                    onDelete={() => onDelete(note._id)}
                />
            ))}
        </div>
    );
}
