import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Color, ResponsiveOrientation } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type Variant = "soft" | "outline" | "faded";

// ─── Props ────────────────────────────────────────────────────────────────────

interface CardProps extends JSX.HTMLAttributes<HTMLDivElement> {
    variant?: Variant;
    orientation?: ResponsiveOrientation;
    color?: Color;
    hoverable?: boolean;
}

interface CardHeaderProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface CardContentProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface CardFooterProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface CardMediaProps extends JSX.HTMLAttributes<HTMLElement> {}

// ─── Components ───────────────────────────────────────────────────────────────

function Card(props: CardProps) {
    // omit returns only the remaining props; the omitted ones are read from `props`
    const rest = omit(
        props,
        "variant",
        "orientation",
        "color",
        "hoverable",
        "class",
        "children",
    );

    return (
        <div
            class={[
                "card",
                props.variant,
                props.orientation,
                props.color,
                props.class,
                { hoverable: props.hoverable },
            ]}
            {...rest}
        >
            {props.children}
        </div>
    );
}

function CardHeader(props: CardHeaderProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["card-header", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function CardContent(props: CardContentProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["card-content", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function CardFooter(props: CardFooterProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["card-footer", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function CardMedia(props: CardMediaProps) {
    const rest = omit(props, "class", "children");

    return (
        <figure class={["card-media", props.class]} {...rest}>
            {props.children}
        </figure>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Card, CardHeader, CardContent, CardFooter, CardMedia };

export type {
    CardProps,
    CardHeaderProps,
    CardContentProps,
    CardFooterProps,
    CardMediaProps,
    Variant as CardVariant,
};
