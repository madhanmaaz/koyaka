import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size, Color } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface RadialProgressProps extends JSX.HTMLAttributes<HTMLDivElement> {
    value?: number;
    size?: Size;
    color?: Color;
    thickness?: number;
}

// ─── Component ────────────────────────────────────────────────────────────────

function RadialProgress(props: RadialProgressProps) {
    const rest = omit(
        props,
        "value",
        "size",
        "color",
        "thickness",
        "style",
        "class",
        "children",
    );

    const value = () => Math.min(Math.max(props.value ?? 0, 0), 100);

    return (
        <div
            class={["radial-progress", props.size, props.color, props.class]}
            style={{
                "--value": value(),
                "--progress-thickness": props.thickness ?? 2,
                ...((props.style as JSX.CSSProperties) ?? {}),
            }}
            role="progressbar"
            aria-valuenow={value()}
            aria-valuemin={0}
            aria-valuemax={100}
            {...rest}
        >
            <svg viewBox="0 0 36 36" aria-hidden="true">
                <circle
                    class="radial-track"
                    cx="18"
                    cy="18"
                    r="16"
                    fill="none"
                />

                <circle
                    class="radial-fill"
                    cx="18"
                    cy="18"
                    r="16"
                    fill="none"
                    pathLength="100"
                    stroke-dasharray="100"
                    stroke-dashoffset={100 - value()}
                />
            </svg>

            <span class="radial-label" aria-hidden="true">
                {props.children ?? `${value()}%`}
            </span>
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { RadialProgress };

export type { RadialProgressProps };
