import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size, Color } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProgressProps extends JSX.ProgressHTMLAttributes<HTMLProgressElement> {
    size?: Size;
    color?: Color;
}

// ─── Components ───────────────────────────────────────────────────────────────

function Progress(props: ProgressProps) {
    const rest = omit(props, "size", "color", "class");

    return (
        <progress
            max={100}
            class={["progress", props.size, props.color, props.class]}
            {...rest}
        />
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Progress };

export type { ProgressProps };
