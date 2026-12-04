import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Orientation } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface GroupProps extends JSX.HTMLAttributes<HTMLDivElement> {
    orientation?: Orientation;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Group(props: GroupProps) {
    const rest = omit(
        props,
        "orientation",

        "class",
        "children",
    );

    return (
        <div class={["group", props.orientation, props.class]} {...rest}>
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Group };

export type { GroupProps };
