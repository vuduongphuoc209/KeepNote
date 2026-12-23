import { SaveStatus as SaveStatusType } from "@/hooks/useAutoSave";

import styles from "./SaveStatus.module.scss";

interface Props {
    status: SaveStatusType;
    onRetry?: () => void;
}

export default function SaveStatus({ status, onRetry }: Props) {
    const statusConfig = {
        idle: {
            icon: "clock",
            label: "Unsaved changes",
            className: styles.idle,
        },

        saving: {
            icon: "loader",
            label: "Saving...",
            className: styles.saving,
        },

        saved: {
            icon: "check",
            label: "Saved",
            className: styles.saved,
        },

        error: {
            icon: "alert-circle",
            label: "Save failed",
            className: styles.error,
        },
    };

    const current = statusConfig[status];

    return (
        <div
            className={`${styles.status} ${current.className}`}
            role="status"
            aria-live="polite"
        >
            <span className={styles.indicator}>
                {current.icon === "loader" && "◌"}
                {current.icon === "check" && "✓"}
                {current.icon === "clock" && "◷"}
                {current.icon === "alert-circle" && "!"}
            </span>

            <span>{current.label}</span>

            {status === "error" && <button onClick={onRetry}>Retry</button>}
        </div>
    );
}
