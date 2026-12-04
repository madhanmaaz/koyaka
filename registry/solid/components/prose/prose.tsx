import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProseProps extends JSX.HTMLAttributes<HTMLDivElement> {
    size?: Size;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Prose(props: ProseProps) {
    const rest = omit(props, "size", "class", "children");

    return (
        <div class={["prose", props.size, props.class]} {...rest}>
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Prose };

export type { ProseProps };
