import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Size, Color } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type Variant =
    | "soft"
    | "outline"
    | "faded"
    | "ghost"
    | "link"
    | "ghost-soft"
    | "ghost-outline"
    | "ghost-faded";

// ─── Props ────────────────────────────────────────────────────────────────────

interface BadgeProps extends JSX.HTMLAttributes<HTMLSpanElement> {
    variant?: Variant;
    size?: Size;
    color?: Color;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Badge(props: BadgeProps) {
    // omit returns only the remaining props; the omitted ones are read from `props`
    const rest = omit(props, "variant", "size", "color", "class", "children");

    return (
        <span
            class={[
                "badge",
                props.variant,
                props.size,
                props.color,
                props.class,
            ]}
            {...rest}
        >
            {props.children}
        </span>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Badge };

export type {
    BadgeProps,
    Variant as BadgeVariant,
    Size as BadgeSize,
    Color as BadgeColor,
};
