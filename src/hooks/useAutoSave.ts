"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface UseAutoSaveOptions<T> {
    value: T;
    onSave: (value: T) => Promise<boolean>;
    delay?: number;
    enabled?: boolean;
}

export const useAutoSave = <T>({
    value,
    onSave,
    delay = 800,
    enabled = true,
}: UseAutoSaveOptions<T>) => {
    const [status, setStatus] = useState<SaveStatus>("saved");

    const savedValueRef = useRef(JSON.stringify(value));
    const latestValueRef = useRef(value);
    const onSaveRef = useRef(onSave);
    const enabledRef = useRef(enabled);

    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const inFlightRef = useRef<Promise<boolean> | null>(null);
    const mountedRef = useRef(false);

    const clearTimer = useCallback(() => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const setStatusIfMounted = useCallback((next: SaveStatus) => {
        if (mountedRef.current) {
            setStatus(next);
        }
    }, []);

    const runSaveRef = useRef<() => Promise<boolean>>(async () => true);

    useEffect(() => {
        latestValueRef.current = value;
        onSaveRef.current = onSave;
        enabledRef.current = enabled;
    }, [value, onSave, enabled]);

    const runSave = useCallback(async (): Promise<boolean> => {
        if (!enabledRef.current) return false;

        while (enabledRef.current) {
            const currentRequest = inFlightRef.current;

            if (currentRequest) {
                const previousSuccess = await currentRequest;

                if (!previousSuccess) {
                    return false;
                }

                continue;
            }

            const snapshot = latestValueRef.current;
            const snapshotJSON = JSON.stringify(snapshot);

            if (snapshotJSON === savedValueRef.current) {
                setStatusIfMounted("saved");
                return true;
            }

            setStatusIfMounted("saving");

            const request = Promise.resolve()
                .then(() => onSaveRef.current(snapshot))
                .catch(() => false);

            inFlightRef.current = request;

            const success = await request;

            if (inFlightRef.current === request) {
                inFlightRef.current = null;
            }

            if (!success) {
                setStatusIfMounted("error");
                return false;
            }

            savedValueRef.current = snapshotJSON;

            if (
                JSON.stringify(latestValueRef.current) !== savedValueRef.current
            ) {
                continue;
            }

            setStatusIfMounted("saved");
            return true;
        }

        return false;
    }, [setStatusIfMounted]);

    useEffect(() => {
        runSaveRef.current = runSave;
    }, [runSave]);

    const scheduleSave = useCallback(() => {
        clearTimer();

        if (!enabledRef.current) return;

        timerRef.current = setTimeout(() => {
            timerRef.current = null;
            void runSaveRef.current();
        }, delay);
    }, [clearTimer, delay]);

    useEffect(() => {
        if (!enabled) {
            clearTimer();
            return;
        }

        const currentJSON = JSON.stringify(value);

        if (currentJSON === savedValueRef.current) {
            return;
        }

        setStatusIfMounted("idle");
        scheduleSave();

        return clearTimer;
    }, [value, enabled, scheduleSave, clearTimer, setStatusIfMounted]);

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
            clearTimer();
        };
    }, [clearTimer]);

    const flush = useCallback(async (): Promise<boolean> => {
        clearTimer();

        if (!enabledRef.current) {
            return true;
        }

        return runSaveRef.current();
    }, [clearTimer]);

    const retry = useCallback(() => {
        if (!enabledRef.current) return;

        setStatusIfMounted("idle");
        scheduleSave();
    }, [scheduleSave, setStatusIfMounted]);

    const markAsSaved = useCallback(
        (newValue: T) => {
            clearTimer();

            const snapshot = JSON.stringify(newValue);

            savedValueRef.current = snapshot;
            latestValueRef.current = newValue;

            setStatusIfMounted("saved");
        },
        [clearTimer, setStatusIfMounted],
    );

    return {
        status,
        retry,
        flush,
        markAsSaved,
    };
};
