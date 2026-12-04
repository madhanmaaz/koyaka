import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Size } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type KbdVariant = "outline";

// ─── Props ────────────────────────────────────────────────────────────────────

interface KbdProps extends JSX.HTMLAttributes<HTMLElement> {
    variant?: KbdVariant;
    size?: Size;
}

type KbdGroupProps = JSX.HTMLAttributes<HTMLSpanElement>;

// ─── Components ───────────────────────────────────────────────────────────────

function Kbd(props: KbdProps) {
    const rest = omit(props, "variant", "size", "class", "children");

    return (
        <kbd {...rest} class={["kbd", props.variant, props.size, props.class]}>
            {props.children}
        </kbd>
    );
}

function KbdGroup(props: KbdGroupProps) {
    const rest = omit(props, "class", "children");

    return (
        <span {...rest} class={["kbd-group", props.class]}>
            {props.children}
        </span>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Kbd, KbdGroup };

export type { KbdProps, KbdGroupProps, KbdVariant };
