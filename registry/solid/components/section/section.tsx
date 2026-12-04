import { omit } from "solid-js";
import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface SectionProps extends JSX.HTMLAttributes<HTMLElement> {
    size?: Size;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Section(props: ParentProps<SectionProps>) {
    const rest = omit(props, "size", "class", "children");

    return (
        <section {...rest} class={["section", props.size, props.class]}>
            {props.children}
        </section>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Section };

export type { SectionProps };
