import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Size, Color } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface CheckboxProps extends JSX.InputHTMLAttributes<HTMLInputElement> {
    size?: Size;
    color?: Color;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Checkbox(props: CheckboxProps) {
    const rest = omit(props, "type", "size", "color", "class", "children");

    return (
        <div class={["checkbox", props.size, props.color, props.class]}>
            <input type="checkbox" {...rest} />
            <span class="checkbox-control"></span>
            <span>{props.children}</span>
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Checkbox };

export type { CheckboxProps };
