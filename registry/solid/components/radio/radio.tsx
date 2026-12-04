import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size, Color } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface RadioProps extends JSX.InputHTMLAttributes<HTMLInputElement> {
    size?: Size;
    color?: Color;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Radio(props: RadioProps) {
    const rest = omit(
        props,
        "type",
        "size",
        "color",

        "class",
        "children",
    );

    return (
        <div class={["radio", props.size, props.color, props.class]}>
            <input type="radio" {...rest} />
            <span class="radio-control"></span>
            <span>{props.children}</span>
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Radio };

export type { RadioProps };
