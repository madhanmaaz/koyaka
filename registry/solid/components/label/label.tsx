import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Color } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type Variant = "surface";

// ─── Props ────────────────────────────────────────────────────────────────────

interface LabelProps extends JSX.LabelHTMLAttributes<HTMLLabelElement> {
    variant?: Variant;
    color?: Color;
}

interface LabelContentProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface LabelTitleProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface LabelDescriptionProps extends JSX.HTMLAttributes<HTMLDivElement> {}

// ─── Components ───────────────────────────────────────────────────────────────

function Label(props: LabelProps) {
    const rest = omit(props, "variant", "color", "class", "children");

    return (
        <label
            class={["label", props.variant, props.class, props.color]}
            {...rest}
        >
            {props.children}
        </label>
    );
}

function LabelContent(props: LabelContentProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["label-content", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function LabelTitle(props: LabelTitleProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["label-title", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function LabelDescription(props: LabelDescriptionProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["label-description", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Label, LabelContent, LabelTitle, LabelDescription };

export type {
    LabelProps,
    LabelContentProps,
    LabelTitleProps,
    LabelDescriptionProps,
    Variant as LabelVariant,
};
