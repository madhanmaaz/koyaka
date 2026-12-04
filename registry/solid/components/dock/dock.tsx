import { omit } from "solid-js";
import type { Component } from "solid-js";
import { dynamic } from "@solidjs/web";
import type { JSX } from "@solidjs/web";

import type { Color, Size } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface DockProps extends JSX.HTMLAttributes<HTMLElement> {
    size?: Size;
    color?: Color;
}

interface DockItemProps extends JSX.HTMLAttributes<HTMLElement> {
    href?: string;

    active?: boolean;
    disabled?: boolean;
}

type DockIconProps = JSX.HTMLAttributes<HTMLSpanElement>;
type DockLabelProps = JSX.HTMLAttributes<HTMLSpanElement>;

// ─── Components ───────────────────────────────────────────────────────────────

function Dock(props: DockProps) {
    const rest = omit(props, "size", "color", "class", "children");

    return (
        <nav {...rest} class={["dock", props.size, props.color, props.class]}>
            {props.children}
        </nav>
    );
}

function DockItem(props: DockItemProps) {
    const rest = omit(props, "href", "active", "disabled", "class", "children");

    // renders <a> when there is an href, otherwise <button>
    const Item = dynamic(() => (props.href ? "a" : "button")) as Component<any>;

    return (
        <Item
            type={props.href ? undefined : "button"}
            {...rest}
            href={props.disabled ? undefined : props.href}
            disabled={props.href ? undefined : props.disabled}
            aria-current={props.active ? "page" : undefined}
            aria-disabled={props.disabled ? "true" : undefined}
            class={[
                "dock-item",
                { active: props.active, disabled: props.disabled },
                props.class,
            ]}
        >
            {props.children}
        </Item>
    );
}

function DockIcon(props: DockIconProps) {
    const rest = omit(props, "class", "children");

    return (
        <span {...rest} class={["dock-icon", props.class]}>
            {props.children}
        </span>
    );
}

function DockLabel(props: DockLabelProps) {
    const rest = omit(props, "class", "children");

    return (
        <span {...rest} class={["dock-label", props.class]}>
            {props.children}
        </span>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Dock, DockItem, DockIcon, DockLabel };

export type { DockProps, DockItemProps, DockIconProps, DockLabelProps };
