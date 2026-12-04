import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Align, Placement } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface IndicatorProps extends JSX.HTMLAttributes<HTMLDivElement> {}

interface IndicatorItemProps extends JSX.HTMLAttributes<HTMLDivElement> {
    placement?: Placement;
    align?: Align;
    offset?: string;
}

// ─── Components ───────────────────────────────────────────────────────────────

function Indicator(props: IndicatorProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["indicator", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function IndicatorItem(props: IndicatorItemProps) {
    const rest = omit(
        props,
        "placement",
        "align",
        "offset",
        "class",
        "children",
    );

    return (
        <div
            class={[
                "indicator-item",
                props.placement ?? "top",
                props.align ?? "end",
                props.class,
            ]}
            style={{ "--indicator-offset": props.offset }}
            {...rest}
        >
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Indicator, IndicatorItem };

export type {
    IndicatorProps,
    IndicatorItemProps,
    Placement as IndicatorPlacement,
    Align as IndicatorAlign,
};
