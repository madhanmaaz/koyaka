import { splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { cn } from "../../helpers/utils";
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
    const [local, others] = splitProps(props, [
        "variant",
        "size",

        "class",
        "children",
    ]);

    return (
        <kbd
            {...others}
            class={cn("kbd", local.variant, local.size, local.class)}
        >
            {local.children}
        </kbd>
    );
}

function KbdGroup(props: KbdGroupProps) {
    const [local, others] = splitProps(props, ["class", "children"]);

    return (
        <span {...others} class={cn("kbd-group", local.class)}>
            {local.children}
        </span>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Kbd, KbdGroup };

export type { KbdProps, KbdGroupProps, KbdVariant };
