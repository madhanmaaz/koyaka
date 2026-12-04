import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size, Color } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type Variant = "soft" | "outline" | "faded";

// ─── Props ────────────────────────────────────────────────────────────────────

interface InputProps extends JSX.InputHTMLAttributes<HTMLInputElement> {
    variant?: Variant;
    size?: Size;
    color?: Color;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Input(props: InputProps) {
    const rest = omit(props, "variant", "size", "color", "class");

    return (
        <input
            class={[
                "input",
                props.variant,
                props.size,
                props.color,
                props.class,
            ]}
            {...rest}
        />
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Input };

export type { InputProps, Variant as InputVariant };
