import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Color, SizeVariant } from "../../helpers/types";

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

interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
    size?: SizeVariant;
    color?: Color;
    disabled?: boolean;
    loading?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Button(props: ButtonProps) {
    // omit returns only the remaining props; the omitted ones are read from `props`
    const rest = omit(
        props,
        "variant",
        "size",
        "color",
        "disabled",
        "loading",
        "class",
        "children",
    );

    const isDisabled = () => props.disabled || props.loading;

    return (
        <button
            disabled={isDisabled()}
            aria-busy={props.loading ? "true" : undefined}
            class={[
                "button",
                props.variant,
                props.size,
                props.color,
                props.class,
                { loading: props.loading },
            ]}
            {...rest}
        >
            {props.children}
        </button>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Button };

export type {
    ButtonProps,
    Variant as ButtonVariant,
    SizeVariant as ButtonSize,
    Color as ButtonColor,
};
