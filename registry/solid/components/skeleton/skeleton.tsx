import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

// ─── Props ────────────────────────────────────────────────────────────────────

type SkeletonProps = JSX.HTMLAttributes<HTMLDivElement>;
type SkeletonBlockProps = JSX.HTMLAttributes<HTMLDivElement>;

// ─── Components ───────────────────────────────────────────────────────────────

// a standalone placeholder, sized with width, height and border radius
function Skeleton(props: SkeletonProps) {
    const rest = omit(props, "class", "children");

    return (
        <div aria-hidden="true" {...rest} class={["skeleton", props.class]}>
            {props.children}
        </div>
    );
}

// wraps real content, so the layout is the same once it loads
function SkeletonBlock(props: SkeletonBlockProps) {
    const rest = omit(props, "class", "children");

    return (
        <div
            aria-hidden="true"
            {...rest}
            class={["skeleton-block", props.class]}
        >
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Skeleton, SkeletonBlock };

export type { SkeletonProps, SkeletonBlockProps };
