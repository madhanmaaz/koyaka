import { omit } from "solid-js";
import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Size, Orientation } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type Variant = "surface" | "split";

// ─── Props ────────────────────────────────────────────────────────────────────

interface ListProps extends JSX.HTMLAttributes<HTMLDivElement> {
    variant?: Variant;
    size?: Size;
    orientation?: Orientation;
}

interface ListItemProps extends JSX.HTMLAttributes<HTMLDivElement> {
    disabled?: boolean;
    active?: boolean;
}

interface ListLabelProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface ListContentProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface ListStartProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface ListEndProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface ListTitleProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface ListDescriptionProps extends JSX.HTMLAttributes<HTMLDivElement> {}

// ─── Components ───────────────────────────────────────────────────────────────

function List(props: ParentProps<ListProps>) {
    const rest = omit(
        props,
        "variant",
        "size",
        "orientation",
        "class",
        "children",
    );

    return (
        <div
            class={[
                "list",
                props.variant,
                props.size,
                props.orientation,
                props.class,
            ]}
            {...rest}
        >
            {props.children}
        </div>
    );
}

function ListItem(props: ParentProps<ListItemProps>) {
    const rest = omit(props, "disabled", "active", "class", "children");

    return (
        <div
            class={[
                "list-item",
                { active: props.active, disabled: props.disabled },
                props.class,
            ]}
            aria-disabled={props.disabled ? "true" : undefined}
            aria-current={props.active ? "true" : undefined}
            {...rest}
        >
            {props.children}
        </div>
    );
}

function ListContent(props: ListContentProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["list-content", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function ListStart(props: ListStartProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["list-start", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function ListEnd(props: ListEndProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["list-end", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function ListLabel(props: ListLabelProps) {
    const rest = omit(props, "class", "children");

    return (
        <div role="presentation" class={["list-label", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function ListTitle(props: ListTitleProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["list-title", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function ListDescription(props: ListDescriptionProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["list-description", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export {
    List,
    ListItem,
    ListContent,
    ListStart,
    ListEnd,
    ListLabel,
    ListTitle,
    ListDescription,
};

export type {
    ListProps,
    ListItemProps,
    ListContentProps,
    ListStartProps,
    ListEndProps,
    ListLabelProps,
    ListTitleProps,
    ListDescriptionProps,
    Variant as ListVariant,
    Size as ListSize,
};
