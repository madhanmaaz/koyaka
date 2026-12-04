import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Size } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type ContainerSize = Size | "xxl";

// ─── Props ────────────────────────────────────────────────────────────────────

interface ContainerProps extends JSX.HTMLAttributes<HTMLDivElement> {
    size?: ContainerSize;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Container(props: ContainerProps) {
    const rest = omit(props, "size", "class", "children");

    return (
        <div class={["container", props.size, props.class]} {...rest}>
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Container };

export type { ContainerProps, ContainerSize };
