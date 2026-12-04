import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size, Color } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type Variant = "soft" | "outline" | "faded";

// ─── Props ────────────────────────────────────────────────────────────────────

interface InputGroupProps extends JSX.HTMLAttributes<HTMLDivElement> {
    variant?: Variant;
    size?: Size;
    color?: Color;
}

// ─── Component ────────────────────────────────────────────────────────────────

function InputGroup(props: InputGroupProps) {
    const rest = omit(props, "variant", "size", "color", "class");

    return (
        <div
            class={[
                "input-group",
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

export { InputGroup };

export type { InputGroupProps, Variant as InputGroupVariant };
