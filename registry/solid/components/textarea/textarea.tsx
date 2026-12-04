import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size, Color } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type TextareaVariant = "soft" | "outline" | "faded";

// ─── Props ────────────────────────────────────────────────────────────────────

interface TextareaProps extends JSX.TextareaHTMLAttributes<HTMLTextAreaElement> {
    variant?: TextareaVariant;
    size?: Size;
    color?: Color;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Textarea(props: TextareaProps) {
    const rest = omit(props, "variant", "size", "color", "class");

    return (
        <textarea
            {...rest}
            class={[
                "textarea",
                props.variant,
                props.size,
                props.color,
                props.class,
            ]}
        />
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Textarea };

export type { TextareaProps, TextareaVariant };
