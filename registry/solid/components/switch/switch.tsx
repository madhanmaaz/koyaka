import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size, Color } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface SwitchProps extends JSX.InputHTMLAttributes<HTMLInputElement> {
    size?: Size;
    color?: Color;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Switch(props: SwitchProps) {
    const rest = omit(props, "type", "size", "color", "class", "children");

    return (
        <div class={["switch", props.size, props.color, props.class]}>
            <input type="checkbox" {...rest} />
            <span class="switch-control"></span>
            <span>{props.children}</span>
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Switch };

export type { SwitchProps };
