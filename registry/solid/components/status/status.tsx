import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size, Color } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface StatusProps extends JSX.HTMLAttributes<HTMLSpanElement> {
    size?: Size;
    color?: Color;
    animate?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Status(props: StatusProps) {
    const rest = omit(props, "size", "color", "animate", "class");

    return (
        <span
            role="status"
            aria-label={props.animate ? "Loading" : undefined}
            {...rest}
            class={[
                "status",
                props.size,
                props.color,
                props.class,
                { animate: props.animate },
            ]}
        />
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Status };

export type { StatusProps };
