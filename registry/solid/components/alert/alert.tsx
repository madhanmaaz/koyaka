import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Color } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type Variant = "soft" | "outline" | "faded";

// ─── Props ────────────────────────────────────────────────────────────────────

interface AlertProps extends JSX.HTMLAttributes<HTMLDivElement> {
    variant?: Variant;
    color?: Color;
}

interface AlertContentProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface AlertTitleProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface AlertDescriptionProps extends JSX.HTMLAttributes<HTMLDivElement> {}

// ─── Components ───────────────────────────────────────────────────────────────

function Alert(props: AlertProps) {
    // omit returns only the remaining props; the omitted ones are read from `props`
    const rest = omit(props, "variant", "color", "class", "children");

    return (
        <div
            class={["alert", props.color, props.variant, props.class]}
            role="alert"
            {...rest}
        >
            {props.children}
        </div>
    );
}

function AlertContent(props: AlertContentProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["alert-content", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function AlertTitle(props: AlertTitleProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["alert-title", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function AlertDescription(props: AlertDescriptionProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["alert-description", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Alert, AlertContent, AlertTitle, AlertDescription };

export type {
    AlertProps,
    AlertContentProps,
    AlertTitleProps,
    AlertDescriptionProps,
    Variant as AlertVariant,
    Color as AlertColor,
};
