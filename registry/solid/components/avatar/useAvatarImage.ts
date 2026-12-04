import { createEffect, createMemo, createSignal } from "solid-js";

// ─── Types ────────────────────────────────────────────────────────────────────

type ImageLoadingStatus = "idle" | "loading" | "loaded" | "error";

interface UseAvatarImageOptions {
    src?: string;
    fallbacks?: string[];
}

interface UseAvatarImageReturn {
    resolvedSrc: () => string | null;
    status: () => ImageLoadingStatus;
}

// ─── Internal ─────────────────────────────────────────────────────────────────

function probeImage(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(url);
        img.onerror = () => reject(new Error(`Failed to load ${url}`));
        img.src = url;
    });
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

// `options` is an accessor, so a change to `src` or `fallbacks` is picked up.
// Pass it like `useAvatarImage(() => ({ src: props.src, fallbacks: props.fallbacks }))`.
function useAvatarImage(
    options: () => UseAvatarImageOptions,
): UseAvatarImageReturn {
    // the memo only changes when the list of urls really changes, so a parent
    // re-render that passes the same urls does not restart the probe
    const allSrcs = createMemo(
        (): string[] =>
            [options().src, ...(options().fallbacks ?? [])].filter(
                (s): s is string => !!s,
            ),
        {
            equals: (a, b) =>
                a.length === b.length && a.every((url, i) => url === b[i]),
        },
    );

    // Both signals are derived from the url list, so reading it is tracked and a
    // new list starts again from its first url. The first state is the same on
    // the server and in the browser, so hydration matches: the first url is shown
    // straight away, and the effect below (browser only) moves on to a fallback
    // or to "error" if it fails. The setters override the value until the list
    // changes again.
    const [resolvedSrc, setResolvedSrc] = createSignal<string | null>(
        () => allSrcs()[0] ?? null,
    );
    const [status, setStatus] = createSignal<ImageLoadingStatus>(() =>
        allSrcs().length ? "loaded" : "idle",
    );

    // Solid 2.0 effects are two functions: the first tracks, the second runs the
    // side effect (browser only) and returns its cleanup
    createEffect(allSrcs, (srcs) => {
        if (srcs.length === 0) {
            setResolvedSrc(null);
            setStatus("error");
            return;
        }

        setStatus("loading");
        let cancelled = false;

        (async () => {
            for (const url of srcs) {
                if (cancelled) return;
                try {
                    await probeImage(url);
                    if (!cancelled) {
                        setResolvedSrc(url);
                        setStatus("loaded");
                    }
                    return;
                } catch {
                    // try the next url
                }
            }
            if (!cancelled) {
                setResolvedSrc(null);
                setStatus("error");
            }
        })();

        return () => {
            cancelled = true;
        };
    });

    return { resolvedSrc, status };
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { useAvatarImage };
export type { UseAvatarImageOptions, UseAvatarImageReturn, ImageLoadingStatus };
