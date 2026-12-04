import { omit } from "solid-js";
import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Size, Color } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type Variant = "spinner" | "arc";

// ─── Props ────────────────────────────────────────────────────────────────────

interface LoaderProps extends JSX.HTMLAttributes<HTMLDivElement> {
    variant?: Variant;
    size?: Size;
    color?: Color;
    label?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Loader(props: ParentProps<LoaderProps>) {
    const rest = omit(
        props,
        "variant",
        "size",
        "color",
        "label",

        "class",
        "children",
    );

    return (
        <div
            class={[
                "loader",
                props.variant,
                props.size,
                props.color,
                props.class,
            ]}
            role="status"
            aria-label={props.label ?? "Loading..."}
            aria-live="polite"
            {...rest}
        >
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Loader };

export type { LoaderProps, Variant as LoaderVariant };
