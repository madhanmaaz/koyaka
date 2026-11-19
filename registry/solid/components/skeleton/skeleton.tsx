import { splitProps } from "solid-js";
import type { JSX } from "solid-js";

import { cn } from "../../helpers/utils";

// ─── Props ────────────────────────────────────────────────────────────────────

type SkeletonProps = JSX.HTMLAttributes<HTMLDivElement>;
type SkeletonBlockProps = JSX.HTMLAttributes<HTMLDivElement>;

// ─── Components ───────────────────────────────────────────────────────────────

// a standalone placeholder, sized with width, height and border radius
function Skeleton(props: SkeletonProps) {
    const [local, others] = splitProps(props, ["class", "children"]);

    return (
        <div aria-hidden="true" {...others} class={cn("skeleton", local.class)}>
            {local.children}
        </div>
    );
}

// wraps real content, so the layout is the same once it loads
function SkeletonBlock(props: SkeletonBlockProps) {
    const [local, others] = splitProps(props, ["class", "children"]);

    return (
        <div
            aria-hidden="true"
            {...others}
            class={cn("skeleton-block", local.class)}
        >
            {local.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Skeleton, SkeletonBlock };

export type { SkeletonProps, SkeletonBlockProps };
