import { splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { cn } from "../../helpers/utils";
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
    const [local, others] = splitProps(props, [
        "align",
        "orientation",
        "color",

        "class",
        "children",
    ]);

    return (
        <div
            role="separator"
            aria-orientation={
                local.orientation === "vertical" ? "vertical" : undefined
            }
            {...others}
            class={cn(
                "divider",
                local.align,
                local.orientation,
                local.color,
                local.class,
            )}
        >
            {local.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Divider };

export type { DividerProps, DividerAlign, DividerOrientation };
