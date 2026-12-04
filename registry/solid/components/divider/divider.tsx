import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Color } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type DividerAlign = "start" | "center" | "end";
type DividerOrientation = "horizontal" | "vertical";

// ─── Props ────────────────────────────────────────────────────────────────────

interface DividerProps extends JSX.HTMLAttributes<HTMLDivElement> {
    /** Where the text sits on the line, center when not set. */
    align?: DividerAlign;
    orientation?: DividerOrientation;
    color?: Color;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Divider(props: DividerProps) {
    const rest = omit(
        props,
        "align",
        "orientation",
        "color",

        "class",
        "children",
    );

    return (
        <div
            role="separator"
            aria-orientation={
                props.orientation === "vertical" ? "vertical" : undefined
            }
            {...rest}
            class={[
                "divider",
                props.align,
                props.orientation,
                props.color,
                props.class,
            ]}
        >
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Divider };

export type { DividerProps, DividerAlign, DividerOrientation };
